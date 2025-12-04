class HomeModel {
    constructor() {
        this.photoNoteList = [];
        this.currentImageFile = null;
        this.currentImageURL = null;
    }

    setPhotoNoteList(list) {
        this.photoNoteList = list;
    }

    getPhotoNoteList() {
        return this.photoNoteList;
    }

    prependPhotoNote(photoNote) {
        this.photoNoteList.unshift(photoNote);
    }

    getPhotoNoteByDocId(docId) {
        return this.photoNoteList.find(pn => pn.docId === docId);
    }

    updatePhotoNoteList(updatedPhotoNote) {
        const index = this.photoNoteList.findIndex(pn => pn.docId === updatedPhotoNote.docId);
        if (index !== -1) {
            this.photoNoteList[index] = updatedPhotoNote;
        }
    }

    removePhotoNoteByDocId(docId) {
        this.photoNoteList = this.photoNoteList.filter(pn => pn.docId !== docId);
    }

    orderPhotoNoteListByTimestamp() {
        this.photoNoteList.sort((a, b) => b.timestamp - a.timestamp);
    }

    setCurrentImageFile(file) {
        this.currentImageFile = file;
    }

    getCurrentImageFile() {
        return this.currentImageFile;
    }

    setCurrentImageURL(url) {
        this.currentImageURL = url;
    }

    getCurrentImageURL() {
        return this.currentImageURL;
    }

    clearCurrentImage() {
        this.currentImageFile = null;
        this.currentImageURL = null;
    }
}

export const homeModel = new HomeModel();