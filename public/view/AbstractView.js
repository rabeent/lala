export class AbstractView {
    constructor(element) {
        this.element = element;
        this.html = null;
    }
    
    
    async onMount() {}
    
    updateView() {}

    
    attachEvents() {}

    onLeave() {}

    setHtml(html) {
        this.html = html;
        this.element.innerHTML = this.html;
    }
}