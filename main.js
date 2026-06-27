// ================= GLOBAL =================
let currentUser = null;
let currentClass = 1;

// ================= LOCAL STORAGE DATA =================
let users = JSON.parse(localStorage.getItem('users')) || []; // {name, email, password}
let students = JSON.parse(localStorage.getItem('students')) || {1: [],2: [],3: [],4: [],5: []};
let marks = JSON.parse(localStorage.getItem('marks')) || {1:{},2:{},3:{},4:{},5:{}};
let attendance = JSON.parse(localStorage.getItem('attendance')) || {1: [],2: [],3: [],4: [],5: []};

// ================= PAGE NAVIGATION =================
function showPage(pageId){
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    let page = document.getElementById(pageId);
    if(page) page.classList.add('active');
}

// ================= SIGNUP =================
const signupForm = document.getElementById('signup-form');
if(signupForm){
    signupForm.addEventListener('submit', function(e){
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        if(users.find(u => u.email === email)){
            alert('Email already registered!');
            return;
        }

        const newUser = {name, email, password};
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        window.location.href = 'dashboard.html';
    });
}

// ================= LOGIN =================
const loginForm = document.getElementById('login-form');
if(loginForm){
    loginForm.addEventListener('submit', function(e){
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        const user = users.find(u => u.email === email && u.password === password);
        if(!user){
            alert('Invalid email or password');
            return;
        }

        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        window.location.href = 'dashboard.html';
    });
}

// ================= DASHBOARD =================
const usernameSpan = document.getElementById('username');
if(usernameSpan){
    let storedUser = JSON.parse(localStorage.getItem('currentUser'));
    if(storedUser){
        currentUser = storedUser;
        usernameSpan.textContent = currentUser.name;
    } else {
        window.location.href = 'login.html';
    }
}

// ================= LOGOUT =================
function logout(){
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// ================= CLASS SELECTION =================
function selectClass(classNumber){
    currentClass = classNumber;
    document.querySelectorAll('.class-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById('current-class').textContent = classNumber;
    document.getElementById('view-class').textContent = classNumber;
    document.getElementById('marks-class').textContent = classNumber;
    loadClassData();
}

// ================= DASHBOARD TABS =================
function showTab(tabId){
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    event.target.classList.add('active');

    if(tabId === 'view-students') loadStudentsTable();
    if(tabId === 'add-marks') loadStudentDropdown();
    if(tabId === 'view-marks') loadMarksTable();
    if(tabId === 'add-attendance') loadAttendanceForm();
    if(tabId === 'view-attendance') loadAttendanceTable();
}

// ================= LOAD CLASS DATA =================
function loadClassData(){
    loadStudentsTable();
    loadStudentDropdown();
    loadMarksTable();
    loadAttendanceForm();
    loadAttendanceTable();
}

// ================= STUDENTS =================
function loadStudentsTable(){
    const tbody = document.querySelector('#students-table tbody');
    const classStudents = students[currentClass];
    tbody.innerHTML = classStudents.length === 0 ? 
        '<tr><td colspan="3" style="text-align:center;padding:20px;color:#666;">No students yet</td></tr>' :
        classStudents.map(s => `<tr>
            <td>${s.roll}</td>
            <td>${s.name}</td>
            <td><button onclick="deleteStudent(${s.roll})" style="background:#ff6b95;color:white;border:none;padding:8px 15px;border-radius:5px;cursor:pointer">Delete</button></td>
        </tr>`).join('');
}

// ================= ADD STUDENT =================
const addStudentForm = document.getElementById('add-student-form');
if(addStudentForm){
    addStudentForm.addEventListener('submit', function(e){
        e.preventDefault();
        const name = document.getElementById('student-name').value;
        const roll = parseInt(document.getElementById('student-roll').value);
        if(name && roll){
            students[currentClass].push({name, roll});
            localStorage.setItem('students', JSON.stringify(students));
            alert('Student added!');
            addStudentForm.reset();
            loadClassData();
        }
    });
}

// ================= DELETE STUDENT =================
function deleteStudent(roll){
    if(confirm('Are you sure to delete?')){
        students[currentClass] = students[currentClass].filter(s => s.roll !== roll);
        if(marks[currentClass][roll]) delete marks[currentClass][roll];
        attendance[currentClass] = attendance[currentClass].filter(a => a.roll !== roll);
        localStorage.setItem('students', JSON.stringify(students));
        localStorage.setItem('marks', JSON.stringify(marks));
        localStorage.setItem('attendance', JSON.stringify(attendance));
        loadClassData();
    }
}

// ================= MARKS =================
const addMarksForm = document.getElementById('add-marks-form');
if(addMarksForm){
    addMarksForm.addEventListener('submit', function(e){
        e.preventDefault();
        const roll = parseInt(document.getElementById('marks-student').value);
        if(!roll) return alert('Select student');
        const markData = {
            bangla: parseInt(document.getElementById('bangla').value) || 0,
            english: parseInt(document.getElementById('english').value) || 0,
            math: parseInt(document.getElementById('math').value) || 0,
            science: parseInt(document.getElementById('science').value) || 0,
            religion: parseInt(document.getElementById('religion').value) || 0,
            ict: parseInt(document.getElementById('ict').value) || 0
        };
        if(!marks[currentClass]) marks[currentClass] = {};
        marks[currentClass][roll] = markData;
        localStorage.setItem('marks', JSON.stringify(marks));
        alert('Marks saved!');
        addMarksForm.reset();
        loadMarksTable();
    });
}

function loadStudentDropdown(){
    const dropdown = document.getElementById('marks-student');
    if(!dropdown) return;
    dropdown.innerHTML = '<option value="">Select Student</option>';
    students[currentClass].forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.roll;
        opt.textContent = `${s.name} (Roll: ${s.roll})`;
        dropdown.appendChild(opt);
    });
}

function loadMarksTable(){
    const tbody = document.querySelector('#marks-table tbody');
    const classMarks = marks[currentClass];
    const classStudents = students[currentClass];
    tbody.innerHTML = Object.keys(classMarks).length === 0 ? 
        '<tr><td colspan="9" style="text-align:center;padding:20px;color:#666;">No marks recorded</td></tr>' :
        classStudents.filter(s => classMarks[s.roll]).map(s => {
            const m = classMarks[s.roll];
            const total = (m.bangla||0)+(m.english||0)+(m.math||0)+(m.science||0)+(m.religion||0)+(m.ict||0);
            const percent = ((total/600)*100).toFixed(1);
            return `<tr>
                <td>${s.name}</td>
                <td>${m.bangla||0}</td>
                <td>${m.english||0}</td>
                <td>${m.math||0}</td>
                <td>${m.science||0}</td>
                <td>${m.religion||0}</td>
                <td>${m.ict||0}</td>
                <td>${total}</td>
                <td>${percent}%</td>
            </tr>`;
        }).join('');
}

// ================= ATTENDANCE =================
const addAttendanceForm = document.getElementById('add-attendance-form');
if(addAttendanceForm){
    addAttendanceForm.addEventListener('submit', function(e){
        e.preventDefault();
        const date = document.getElementById('attendance-date').value;
        document.querySelectorAll('.attendance-status').forEach(el => {
            const roll = parseInt(el.dataset.roll);
            const status = el.value;
            const student = students[currentClass].find(s => s.roll === roll);
            if(student){
                attendance[currentClass].push({date, name: student.name, roll, status});
            }
        });
        localStorage.setItem('attendance', JSON.stringify(attendance));
        alert('Attendance saved!');
        loadAttendanceForm();
        loadAttendanceTable();
    });
};

function loadAttendanceForm(){
    const container = document.getElementById('attendance-students');
    if(!container) return;
    const classStudents = students[currentClass];
    container.innerHTML = classStudents.length === 0 ?
        '<p style="text-align:center;color:#666;padding:20px;">No students yet</p>' :
        classStudents.map(s => `<div class="form-group">
            <label>${s.name} (Roll: ${s.roll})</label>
            <select class="attendance-status" data-roll="${s.roll}" style="width:100%;padding:8px;border-radius:5px;border:1px solid #ddd;">
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
            </select>
        </div>`).join('');
    const dateInput = document.getElementById('attendance-date');
    if(dateInput) dateInput.valueAsDate = new Date();
}

function loadAttendanceTable(){
    const tbody = document.querySelector('#attendance-table tbody');
    const classAttendance = attendance[currentClass];
    tbody.innerHTML = classAttendance.length === 0 ? 
        '<tr><td colspan="4" style="text-align:center;padding:20px;color:#666;">No attendance records</td></tr>' :
        classAttendance.map(r => `<tr>
            <td>${r.date}</td>
            <td>${r.name}</td>
            <td>${r.roll}</td>
            <td>${r.status}</td>
        </tr>`).join('');
}

// ================= MOBILE MENU TOGGLE =================
document.addEventListener("DOMContentLoaded", () => {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const navMenu = document.getElementById("nav-menu");

    if (menuBtn && navMenu) {
        menuBtn.addEventListener("click", () => {
            navMenu.classList.toggle("active"); // active ক্লাসটি অন/অফ করবে
        });
    }
});