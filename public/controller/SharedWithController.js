import { getSharedWithPhotoNoteListFromFirestore } from "./firestore_controller.js";
import { sharedWithModel } from "../model/SharedWithModel.js";

class SharedWithController {
    async loadData() {
        try {
            const photoNotes = await getSharedWithPhotoNoteListFromFirestore();
            sharedWithModel.setPhotoNoteList(photoNotes);
        } catch (error) {
            console.error("Error loading shared photo notes:", error);
            alert("Error loading shared notes. You may need to create a Firestore index. Check the console (F12) for a link.");
            sharedWithModel.setPhotoNoteList([]);
        }
    }
}

export const sharedWithController = new SharedWithController();