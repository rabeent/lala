// public/model/PhotoNote.js

export class PhotoNote {
    constructor(args) {
        this.docId = args.docId || null; // Firestore document ID
        this.uid = args.uid;
        this.email = args.email;
        this.caption = args.caption;
        this.description = args.description || '';
        this.imageName = args.imageName;
        this.imageURL = args.imageURL;
        this.sharedWith = args.sharedWith || []; // Array of emails
        this.timestamp = args.timestamp || Date.now(); // Creation or last update time
    }

    // Method to convert PhotoNote object to Firestore-compatible data
    toFirestore() {
        return {
            uid: this.uid,
            email: this.email,
            caption: this.caption,
            description: this.description,
            imageName: this.imageName,
            imageURL: this.imageURL,
            sharedWith: this.sharedWith,
            timestamp: this.timestamp
        };
    }

    // Static method to validate and parse sharedWith emails
    static validateSharedWithEmails(emailsString) {
        const result = {
            valid: true,
            emails: [],
            invalidEmails: []
        };

        if (!emailsString) {
            return result; // No emails provided, considered valid (optional field)
        }

        // Split by both comma and semicolon, then trim each part
        const parts = emailsString.split(/[;,]/).map(email => email.trim()).filter(email => email !== '');

        const emailRegex = /^[0-9A-Za-z]+@uco.com$/; // Revised regex for specific domain

        parts.forEach(email => {
            if (emailRegex.test(email)) {
                result.emails.push(email);
            } else {
                result.invalidEmails.push(email);
                result.valid = false;
            }
        });

        // Ensure unique emails
        result.emails = [...new Set(result.emails)];

        return result;
    }
}