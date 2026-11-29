class History {
  constructor(limit=5) {this.limit=limit;this.steps=[];}
  snapshot() {return JSON.stringify(scene);}
  commit(before) {
    if(this.snapshot()===before) return;
    this.steps.push(before);
    if(this.steps.length>this.limit) this.steps.shift();
  }
  undo() {
    if(this.steps.length) Object.assign(scene,JSON.parse(this.steps.pop()));
  }
}
const edits=new History();
