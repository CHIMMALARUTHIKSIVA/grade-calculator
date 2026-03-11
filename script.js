let subjectCounter = 0;

// Initialize
loadSavedSubjectsOnStart();

function loadSavedSubjectsOnStart(){
    if(localStorage.getItem('savedSubjects')){
        let savedSubjects = JSON.parse(localStorage.getItem('savedSubjects'));
        savedSubjects.forEach(name => addSubjectField(name));
    } else {
        addSubjectField();
    }
}

// Add dynamic field
function addSubjectField(subjectName=""){
    subjectCounter++;
    const container = document.getElementById('subject-container');

    const wrapper = document.createElement('div');
    wrapper.className = 'input-wrapper';

    // Subject input
    const subInput = document.createElement('input');
    subInput.type = 'text';
    subInput.placeholder = 'Subject Name';
    subInput.value = subjectName;
    subInput.oninput = function(){ validateSubjectInput(this); };
    subInput.onkeydown = function(e){
        if(e.key==='Enter'){
            // focus next input sibling (marks)
            this.nextElementSibling.focus();
        }
    };

    // Marks input
    const markInput = document.createElement('input');
    markInput.type = 'text';
    markInput.placeholder = 'Marks';
    markInput.oninput = function(){ validateMarksInput(this); };
    markInput.onkeydown = function(e){
        if(e.key==='Enter'){
            // focus next subject input in DOM
            const allSubs = Array.from(document.querySelectorAll('#subject-container input[type="text"]:not([placeholder="Marks"])'));
            const idx = allSubs.indexOf(wrapper.querySelector('input[placeholder="Subject Name"]'));
            if(idx>=0 && idx<allSubs.length-1){
                allSubs[idx+1].focus();
            } else {
                calculateGrade();
            }
        }
    };

    // Delete icon inside wrapper
    const delIcon = document.createElement('span');
    delIcon.className = 'delete-icon';
    delIcon.innerHTML = '&times;';
    delIcon.title = "Delete this subject";
    delIcon.onclick = function(){ container.removeChild(wrapper); };

    wrapper.appendChild(subInput);
    wrapper.appendChild(markInput);
    wrapper.appendChild(delIcon);
    container.appendChild(wrapper);
}

// Validation
function validateSubjectInput(input){
    const regex = /^[A-Za-z\s]*$/;
    if(!regex.test(input.value)){
        alert("Subject name must contain letters only");
        input.value = input.value.replace(/[^A-Za-z\s]/g,"");
    }
}

function validateMarksInput(input){
    const regex = /^[0-9]*$/;
    if(!regex.test(input.value)){
        alert("Marks must be numbers only (0-100)");
        input.value = input.value.replace(/[^0-9]/g,"");
    }
    if(input.value!==""){
        let mark = parseInt(input.value);
        if(mark<0 || mark>100){ alert("Marks must be 0-100"); input.value=""; }
    }
}

// Save/load
function saveSubjects(){
    const subs = Array.from(document.querySelectorAll('#subject-container input[placeholder="Subject Name"]')).map(i=>i.value.trim());
    localStorage.setItem('savedSubjects', JSON.stringify(subs));
    alert("Subjects saved!");
}
function loadSubjects(){
    const container = document.getElementById('subject-container');
    container.innerHTML="";
    if(localStorage.getItem('savedSubjects')){
        let subs = JSON.parse(localStorage.getItem('savedSubjects'));
        subs.forEach(name => addSubjectField(name));
    }
}

// Grades
function getGrade(mark){
    if(mark>=90) return "A+";
    if(mark>=80) return "A";
    if(mark>=70) return "B";
    if(mark>=60) return "C";
    if(mark>=50) return "D";
    return "Fail";
}

// Calculate
function calculateGrade(){
    const container = document.getElementById('subject-container');
    const name = document.getElementById('name').value.trim();
    if(name===""){ alert("Enter student name"); return; }

    let failFlag=false,total=0,resultHTML="<b>Subject Results</b><br><br>";
    const wrappers = container.querySelectorAll('.input-wrapper');
    for(let w of wrappers){
        let sub = w.querySelector('input[placeholder="Subject Name"]').value.trim();
        let markStr = w.querySelector('input[placeholder="Marks"]').value.trim();
        if(sub===""){ alert("Enter subject name"); return; }
        if(markStr===""){ alert("Enter marks for "+sub); return; }
        let mark = parseInt(markStr);
        if(mark<0 || mark>100){ alert("Marks must be 0-100"); return; }
        if(mark<30) failFlag=true;
        total+=mark;
        resultHTML+=sub+" : "+mark+" → Grade: "+getGrade(mark)+"<br>";
    }
    let avg = total/wrappers.length;
    let finalGrade = failFlag?"FAIL":getGrade(avg);
    resultHTML+="<br><b>Total Marks:</b> "+total;
    resultHTML+="<br><b>Average:</b> "+avg.toFixed(2);
    resultHTML+="<br><b>Final Grade:</b> "+finalGrade;
    document.getElementById('result').innerHTML=resultHTML;
}