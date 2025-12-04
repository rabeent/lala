// public/controller/HomeController.js

import { currentUser } from "./firebase_auth.js";
import { homeModel } from "../model/HomeModel.js";
import { homeView } from "../view/HomeView.js";
import { PhotoNote } from "../model/PhotoNote.js";
import {
    addPhotoNoteToFirestore,
    updatePhotoNoteInFirestore,
    deletePhotoNoteFromFirestore
} from "./firestore_controller.js";
import {
    uploadImageToCloudStorage,
    deleteImageFromCloudStorage
} from "./cloudstorage_controller.js";
import { generateDescriptionFromImage } from "./gemini_vision.js";

class HomeController {
    // THIS FUNCTION IS NOW CORRECT
    onChangeImageFile(e) {
        const file = e.target.files[0];
        if (!file) {
            homeModel.clearCurrentImage();
            homeView.clearImagePreview();
            return;
        }

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            e.target.value = '';
            homeModel.clearCurrentImage();
            homeView.clearImagePreview();
            return;
        }

        homeModel.setCurrentImageFile(file);
        
        const reader = new FileReader();
        // 1. Define what happens when the reader loads
        reader.onload = (event) => {
            homeModel.setCurrentImageURL(event.target.result);
            homeView.showImagePreview(event.target.result);
        };
        // 2. Start the reader (this line was in the wrong place)
        reader.readAsDataURL(file);
    }

    async onSubmitCreatePhotoNote(e) {
        e.preventDefault();

        const imageFile = homeModel.getCurrentImageFile();
        if (!imageFile) {
            alert('Please select an image');
            return;
        }

        const caption = e.target.caption.value.trim();
        const description = e.target.description.value.trim();
        const sharedWithString = e.target.sharedWith.value.trim();

        if (!caption) {
            alert('Please enter a caption');
            return;
        }

        const validation = PhotoNote.validateSharedWithEmails(sharedWithString);
        if (!validation.valid) {
            alert(`Invalid email format:\n${validation.invalidEmails.join('\n')}\n\nEmails must be in format: name@uco.com`);
            return;
        }

        homeView.showProgressIndicator(true);

        try {
            const { imageName, imageURL } = await uploadImageToCloudStorage(
                imageFile,
                currentUser.uid
            );

            const newPhotoNote = new PhotoNote({
                uid: currentUser.uid,
                email: currentUser.email,
                caption: caption,
                description: description,
                imageName: imageName,
                imageURL: imageURL,
                sharedWith: validation.emails,
                timestamp: Date.now()
            });

            const docId = await addPhotoNoteToFirestore(newPhotoNote);
            newPhotoNote.docId = docId;

            homeModel.prependPhotoNote(newPhotoNote);
            homeView.updateView();

            e.target.reset();
            homeModel.clearCurrentImage();
            homeView.clearImagePreview();
            
            if (document.activeElement) document.activeElement.blur();
            const modal = bootstrap.Modal.getInstance(document.getElementById('modal-create-photonote'));
            modal.hide();

        } catch (error) {
            console.error('Error creating photo note:', error);
            alert('Error creating photo note: ' + error.message);
        } finally {
            homeView.showProgressIndicator(false);
        }
    }

    async onClickPhotoNote(docId) {
        const photoNote = homeModel.getPhotoNoteByDocId(docId);
        if (!photoNote) return;

        if (currentUser.uid !== photoNote.uid) {
            alert('You can only edit photo notes you own.');
            return;
        }

        const hasNoDescription = !photoNote.description || photoNote.description.trim() === "";
        
        if (hasNoDescription) {
            if (confirm("Do you want to generate a description for this image by Gemini?")) {
                homeView.showProgressIndicator(true, "Generating description...");
                try {
                    const newDescription = await generateDescriptionFromImage(photoNote.imageURL);
                    if (newDescription) {
                        photoNote.description = newDescription;
                        await updatePhotoNoteInFirestore(docId, { description: newDescription });
                        homeModel.updatePhotoNoteList(photoNote);
                        homeView.updateView(); 
                    }
                } catch (error) {
                    console.error("Error in Gemini generation flow:", error);
                } finally {
                    homeView.showProgressIndicator(false);
                }
            }
        }
        
        homeView.showEditPhotoNoteModal(photoNote);
    }

    onContextMenuPhotoNote(e, docId) {
        e.preventDefault();
        
        const photoNote = homeModel.getPhotoNoteByDocId(docId);
        if (!photoNote) return;

        if (currentUser.uid !== photoNote.uid) {
            alert('You can only delete your own photo notes');
            return;
        }

        if (confirm('Are you sure you want to delete this photo note?')) {
            this.deletePhotoNote(docId);
        }
    }

    async onSubmitEditPhotoNote(e) {
        e.preventDefault();

        const docId = e.target.docId.value;
        const photoNote = homeModel.getPhotoNoteByDocId(docId);
        
        if (!photoNote) {
            alert('Photo note not found');
            return;
        }

        if (currentUser.uid !== photoNote.uid) {
            alert('You can only edit your own photo notes');
            return;
        }

        const caption = e.target.caption.value.trim();
        const description = e.target.description.value.trim();
        const sharedWithString = e.target.sharedWith.value.trim();

        if (!caption) {
            alert('Please enter a caption');
            return;
        }

        const validation = PhotoNote.validateSharedWithEmails(sharedWithString);
        if (!validation.valid) {
            alert(`Invalid email format:\n${validation.invalidEmails.join('\n')}\n\nEmails must be in format: name@uco.com`);
            return;
        }

        const sharedWithChanged = JSON.stringify(photoNote.sharedWith.sort()) !== JSON.stringify(validation.emails.sort());
        
        if (caption === photoNote.caption && 
            description === photoNote.description && 
            !sharedWithChanged) {
            
            if (document.activeElement) document.activeElement.blur();
            const modal = bootstrap.Modal.getInstance(document.getElementById('modal-edit-photonote'));
            modal.hide();
            return;
        }

        homeView.showProgressIndicator(true);

        try {
            photoNote.timestamp = Date.now(); 

            const updatedData = {
                caption: caption,
                description: description,
                sharedWith: validation.emails,
                timestamp: photoNote.timestamp 
            };

            await updatePhotoNoteInFirestore(docId, updatedData);

            photoNote.caption = caption;
            photoNote.description = description;
            photoNote.sharedWith = validation.emails;

            homeModel.updatePhotoNoteList(photoNote);
            homeModel.orderPhotoNoteListByTimestamp(); 
            homeView.updateView();

            if (document.activeElement) document.activeElement.blur();
            const modal = bootstrap.Modal.getInstance(document.getElementById('modal-edit-photonote'));
            modal.hide();

        } catch (error) {
            console.error('Error updating photo note:', error);
            alert('Error updating photo note: ' + error.message);
        } finally {
            homeView.showProgressIndicator(false);
        }
    }

    async deletePhotoNote(docId) {
        const photoNote = homeModel.getPhotoNoteByDocId(docId);
        if (!photoNote) return;

        homeView.showProgressIndicator(true);

        try {
            try {
                await deleteImageFromCloudStorage(photoNote.imageName, photoNote.uid);
            } catch (e) {
                if (e.code === 'storage/object-not-found') {
                    console.warn(`Image file not found in Storage, but proceeding to delete Firestore doc: ${photoNote.imageName}`);
                } else {
                    throw e; 
                }
            }
            await deletePhotoNoteFromFirestore(docId);

            homeModel.removePhotoNoteByDocId(docId);
            homeView.updateView();

        } catch (error) {
            console.error('Error deleting photo note:', error);
            alert('Error deleting photo note: ' + error.message);
        } finally {
            homeView.showProgressIndicator(false);
        }
    }
}

export const homeController = new HomeController();