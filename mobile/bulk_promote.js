const { initializeApp } = require('firebase/app');
const { getFirestore, collection, query, where, getDocs, doc, updateDoc } = require('firebase/firestore');

// Your Firebase Config (Keep this secure in production)
const firebaseConfig = {
    apiKey: "AIzaSyDYRAg1SR1Z_Z4oDfPhrNUSOfdnlm-D63U",
    authDomain: "citizencomplaint-2021b.firebaseapp.com",
    projectId: "citizencomplaint-2021b",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/**
 * Bulk updates user roles to 'admin' based on a list of emails.
 * @param {string[]} emails - Array of email addresses to promote.
 */
async function bulkPromoteToAdmin(emails) {
    if (!emails || emails.length === 0) {
        console.error("No emails provided. Please add emails to the list inside the script.");
        return;
    }

    console.log(`Starting bulk update for ${emails.length} users...`);

    for (const email of emails) {
        const trimmedEmail = email.trim();
        try {
            const q = query(collection(db, "users"), where("email", "==", trimmedEmail));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                console.warn(`[SKIP] User with email "${trimmedEmail}" not found in database.`);
                continue;
            }

            const userDoc = querySnapshot.docs[0];
            const userRef = doc(db, "users", userDoc.id);

            await updateDoc(userRef, { role: "admin" });
            console.log(`[SUCCESS] "${trimmedEmail}" is now an admin.`);
        } catch (error) {
            console.error(`[ERROR] Failed to update "${trimmedEmail}":`, error.message);
        }
    }

    console.log("\nBulk update finished.");
    process.exit(0);
}

// PASTE YOUR EMAILS FROM EXCEL HERE
const emailsFromExcel = [
    "example1@email.com",
    "example2@email.com",
    // Add more emails here...
];

bulkPromoteToAdmin(emailsFromExcel);
