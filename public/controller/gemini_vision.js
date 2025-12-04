import { functions } from "./firebase_core.js";
import { httpsCallable } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-functions.js";

// Get a reference to the live Cloud Function we deployed
const generateDescriptionFunction = httpsCallable(functions, 'generateDescription');

export async function generateDescriptionFromImage(imageUrl) {
    try {
        console.log("Calling live generateDescription Cloud Function...");
        const result = await generateDescriptionFunction({ imageUrl });
        console.log("Cloud Function returned:", result);
        return result.data.description;
    } catch (error) {
        console.error("Error calling generateDescription Cloud Function:", error);
        alert(`Error generating description: ${error.message}`);
        return null;
    }
}