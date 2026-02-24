const { initializeApp } = require('firebase/app');
const { getFirestore, collection, query, where, getDocs, doc, updateDoc } = require('firebase/firestore');

// Your Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyDYRAg1SR1Z_Z4oDfPhrNUSOfdnlm-D63U",
    authDomain: "citizencomplaint-2021b.firebaseapp.com",
    projectId: "citizencomplaint-2021b",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function promoteToAdmin(email) {
    if (!email) {
        console.error("Please provide your email. Usage: node promote_admin.js your@email.com");
        return;
    }

    try {
        console.log(`Searching for user with email: ${email}...`);
        const q = query(collection(db, "users"), where("email", "==", email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.error("User not found! Make sure you registered with this email first.");
            return;
        }

        const userDoc = querySnapshot.docs[0];
        const userRef = doc(db, "users", userDoc.id);

        console.log("Updating role to admin...");
        await updateDoc(userRef, { role: "admin" });

        console.log("Success! You are now an admin.");
        console.log("Please Logout and Log In again in your app to see the Admin Dashboard.");
        process.exit(0);
    } catch (error) {
        console.error("Error updating role:", error);
        process.exit(1);
    }
}

const targetEmail = process.argv[2];
promoteToAdmin(targetEmail);
