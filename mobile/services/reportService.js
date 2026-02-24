import {
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const REPORTS_COL = 'reports';

// ─── Lightweight JS Keyword Classifier ───────────────────────────────────────
const CATEGORY_KEYWORDS = {
    Infrastructure: ['road', 'bridge', 'pothole', 'pipe', 'water', 'sewer', 'drain', 'sidewalk', 'pavement', 'construction', 'building', 'wall', 'crack', 'broken'],
    Lighting: ['light', 'lamp', 'streetlight', 'dark', 'electricity', 'power', 'bulb', 'illuminat'],
    Environment: ['trash', 'garbage', 'waste', 'pollution', 'dirty', 'litter', 'smell', 'chemical', 'tree', 'flood', 'dump', 'recycle'],
    Traffic: ['traffic', 'car', 'signal', 'accident', 'jam', 'road block', 'parking', 'vehicle', 'sign', 'crosswalk', 'speeding'],
    'Public Safety': ['crime', 'danger', 'unsafe', 'vandal', 'theft', 'fire', 'emergency', 'violence', 'drug', 'suspicious', 'hazard'],
};

const EMERGENCY_KEYWORDS = ['fire', 'accident', 'flooding', 'collapse', 'explosion', 'emergency', 'hazard', 'danger', 'injury'];

function classifyReport(description) {
    const lower = description.toLowerCase();
    let bestCategory = 'Other';
    let bestCount = 0;

    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        const count = keywords.filter((kw) => lower.includes(kw)).length;
        if (count > bestCount) {
            bestCount = count;
            bestCategory = category;
        }
    }
    return bestCategory;
}

function assignPriority(description, category) {
    const lower = description.toLowerCase();
    if (EMERGENCY_KEYWORDS.some((kw) => lower.includes(kw))) return 'High';
    if (category === 'Infrastructure') return 'Medium';
    return 'Low';
}

// ─── Report Service ───────────────────────────────────────────────────────────

export const reportService = {
    /**
     * Create a new report for the current user.
     * @param {string} uid - Firebase Auth UID of the current user
     * @param {object} reportData - { title, description, semanticLocation, location, userCategory, imageUrl }
     */
    async createReport(uid, reportData) {
        const aiCategory = classifyReport(reportData.description);
        const priority = assignPriority(reportData.description, aiCategory);

        const docRef = await addDoc(collection(db, REPORTS_COL), {
            title: reportData.title,
            description: reportData.description,
            semanticLocation: reportData.semanticLocation || '',
            location: reportData.location || null,
            userCategory: reportData.userCategory || 'Other',
            imageUrl: reportData.imageUrl || null,
            aiCategory,
            priority,
            status: 'pending',
            assignedDepartment: 'General Services',
            createdBy: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        return { id: docRef.id, aiCategory, priority, status: 'pending' };
    },

    /**
     * Get reports for a specific user (citizen view).
     */
    async getMyReports(uid) {
        const q = query(
            collection(db, REPORTS_COL),
            where('createdBy', '==', uid),
            orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    /**
     * Get all reports (admin view), with optional category filter.
     */
    async getAllReports(categoryFilter = null) {
        let q;
        if (categoryFilter) {
            q = query(
                collection(db, REPORTS_COL),
                where('aiCategory', '==', categoryFilter),
                orderBy('createdAt', 'desc')
            );
        } else {
            q = query(collection(db, REPORTS_COL), orderBy('createdAt', 'desc'));
        }
        const snap = await getDocs(q);
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },

    /**
     * Get a single report by its Firestore document ID.
     */
    async getReportById(id) {
        const snap = await getDoc(doc(db, REPORTS_COL, id));
        if (!snap.exists()) throw new Error('Report not found');
        return { id: snap.id, ...snap.data() };
    },

    /**
     * Update a report (admin only — status, assignedDepartment, priority).
     */
    async updateReport(id, data) {
        const ref = doc(db, REPORTS_COL, id);
        await updateDoc(ref, { ...data, updatedAt: serverTimestamp() });
        const updated = await getDoc(ref);
        return { id: updated.id, ...updated.data() };
    },

    /**
     * Get category statistics (count of reports per aiCategory).
     */
    async getStats() {
        const snap = await getDocs(collection(db, REPORTS_COL));
        const stats = {};
        snap.docs.forEach((d) => {
            const cat = d.data().aiCategory || 'Other';
            stats[cat] = (stats[cat] || 0) + 1;
        });
        return stats;
    },
};
