// public/controller/firestore_controller.js

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    doc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
import { app } from "./firebase_core.js";
import { PhotoNote } from "../model/PhotoNote.js";
import { currentUser } from "./firebase_auth.js";

export const db = getFirestore(app);

const PHOTONOTE_COLLECTION = 'photonotes';

// Function to add a new PhotoNote document to Firestore
export async function addPhotoNoteToFirestore(photoNote) {
    const data = photoNote.toFirestore();
    const docRef = await addDoc(collection(db, PHOTONOTE_COLLECTION), data);
    return docRef.id;
}

// Function to get PhotoNotes for the current user (OWNED)
export async function getPhotoNoteListFromFirestore() {
    if (!currentUser) return [];
    const uid = currentUser.uid;
    
    const q = query(
        collection(db, PHOTONOTE_COLLECTION),
        where('uid', '==', uid),
        orderBy('timestamp', 'desc')
    );
    
    let photoNoteList = [];
    try {
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach(doc => {
            const pn = new PhotoNote({ ...doc.data(), docId: doc.id });
            photoNoteList.push(pn);
        });
        return photoNoteList;
    } catch (error) {
        console.error("Error getting owned photo note list:", error);
        if (error.code === 'failed-precondition') {
            alert('Firestore query failed. You may need to create an index. Check the browser console (F12) for a link.');
        }
        return [];
    }
}

// NEW: Function to get PhotoNotes SHARED with the current user
export async function getSharedWithPhotoNoteListFromFirestore() {
    if (!currentUser) return [];
    const email = currentUser.email;

    const q = query(
        collection(db, PHOTONOTE_COLLECTION),
        where('sharedWith', 'array-contains', email),
        orderBy('timestamp', 'desc')
    );

    let photoNoteList = [];
    try {
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach(doc => {
            const pn = new PhotoNote({ ...doc.data(), docId: doc.id });
            photoNoteList.push(pn);
        });
        return photoNoteList;
    } catch (error) {
        console.error("Error getting shared photo note list:", error);
        if (error.code === 'failed-precondition') {
            alert('Firestore query failed. You may need to create a composite index. Check the browser console (F12) for a link.');
        }
        return [];
    }
}

// Function to update an existing PhotoNote in Firestore
export async function updatePhotoNoteInFirestore(docId, updatedData) {
    const docRef = doc(db, PHOTONOTE_COLLECTION, docId);
    await updateDoc(docRef, updatedData);
}

// Function to delete a PhotoNote from Firestore
export async function deletePhotoNoteFromFirestore(docId) {
    const docRef = doc(db, PHOTONOTE_COLLECTION, docId);
    await deleteDoc(docRef);
}