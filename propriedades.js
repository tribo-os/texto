export class Controles {
  constructor(){
    this.open=document.getElementById('open');
    this.pick=document.getElementById('pick');
    this.find=document.getElementById('find');
    this.save=document.getElementById('save');
    this.wrap=document.getElementById('wrap');
    this.path=document.getElementById('path');
    this.position=document.getElementById('position');
    this.status=document.querySelector('output');
    this.tabs=document.getElementById('document-tabs');
    this.empty=document.querySelector('main section');
    this.host=document.getElementById('editor');
  }
}
