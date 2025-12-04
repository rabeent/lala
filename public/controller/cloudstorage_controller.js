// public/controller/cloudstorage_controller.js

import { 
    getStorage, 
    ref, 
    uploadBytes, 
    getDownloadURL,
    deleteObject 
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-storage.js";
import { app } from "./firebase_core.js";

const storage = getStorage(app);

export async function uploadImageToCloudStorage(imageFile, userId) {
    const timestamp = Date.now();
    const imageName = `${timestamp}_${imageFile.name}`;
    
    // UPDATED: Storage path now includes 'image_folder/' and the 'userId'
    const storageRef = ref(storage, `image_folder/${userId}/${imageName}`);
    
    // Add custom metadata
    const metadata = {
        customMetadata: {
            userId: userId
        }
    };

    await uploadBytes(storageRef, imageFile, metadata);
    const imageURL = await getDownloadURL(storageRef);
    
    // Return the simple image name, not the full path
    return { imageName, imageURL };
}

export async function deleteImageFromCloudStorage(imageName, userId) {
    // We need the userId to reconstruct the full path to delete the image
    const storageRef = ref(storage, `image_folder/${userId}/${imageName}`);
    await deleteObject(storageRef);
}