class SharedWithModel {
    constructor() {
        this.photoNoteList = [];
    }

    setPhotoNoteList(list) {
        this.photoNoteList = list;
    }

    getPhotoNoteList() {
        return this.photoNoteList;
    }
}

export const sharedWithModel = new SharedWithModel();