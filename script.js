// script.js
let currentPage = 'welcome-page';

// Navigation Function with Smooth Animation (faster: 300ms)
function navigateTo(pageId) {
    if (pageId === currentPage) return;

    const oldPage = document.getElementById(currentPage);
    const newPage = document.getElementById(pageId);

    if (oldPage) {
        oldPage.style.opacity = '0';
        setTimeout(() => {
            oldPage.classList.remove('active');
            newPage.classList.add('active');
            newPage.style.opacity = '0';
            setTimeout(() => {
                newPage.style.opacity = '1';
            }, 10);
        }, 300); // Faster fade-out wait: 300ms
    } else {
        newPage.classList.add('active');
        newPage.style.opacity = '1';
    }

    currentPage = pageId;

    if (pageId === 'appointments-page') {
        loadAppointments();
    }
    if (pageId === 'profile-page') {
        checkLoginStatus();
    }
}

// Date Selection
let selectedDate = 'Today';
function selectDate(button, date) {
    document.querySelectorAll('.date-selector button').forEach(btn => {
        btn.classList.remove('selected');
    });
    button.classList.add('selected');
    selectedDate = date;
    document.getElementById('custom-date').style.display = 'none';
}

function selectCustomDate() {
    document.querySelectorAll('.date-selector button').forEach(btn => {
        btn.classList.remove('selected');
    });
    const customBtn = event.target;
    customBtn.classList.add('selected');
    document.getElementById('custom-date').style.display = 'block';
    selectedDate = 'Custom';
}

// Confirm Reservation and Save to LocalStorage (only if logged in)
function confirmReservation() {
    const loggedInUser = localStorage.getItem('loggedInUser');
    if (!loggedInUser) {
        alert('Please create an account and login to book an appointment.');
        navigateTo('profile-page');
        return;
    }

    const hospital = document.getElementById('hospital').value;
    const patientName = document.getElementById('patient-name').value;
    const time = document.getElementById('time-selector').value;
    let date = selectedDate;

    if (selectedDate === 'Custom') {
        date = document.getElementById('custom-date').value;
    }

    if (!hospital || !patientName || !date || !time) {
        alert('Please fill all fields.');
        return;
    }

    // Save appointment to localStorage under the user's key
    const userAppointmentsKey = `appointments_${loggedInUser}`;
    let appointments = JSON.parse(localStorage.getItem(userAppointmentsKey)) || [];
    appointments.push({ hospital, patientName, date, time });
    localStorage.setItem(userAppointmentsKey, JSON.stringify(appointments));

    alert(`Reservation confirmed for ${patientName} at ${hospital} on ${date} at ${time}.`);
    navigateTo('appointments-page');
}

// Load Appointments (user-specific)
function loadAppointments() {
    const loggedInUser = localStorage.getItem('loggedInUser');
    const list = document.getElementById('appointments-list');
    list.innerHTML = '';
    if (!loggedInUser) {
        list.innerHTML = '<li>Please login to view your appointments.</li>';
        return;
    }

    const userAppointmentsKey = `appointments_${loggedInUser}`;
    let appointments = JSON.parse(localStorage.getItem(userAppointmentsKey)) || [];
    if (appointments.length === 0) {
        list.innerHTML = '<li>No appointments booked yet.</li>';
    } else {
        appointments.forEach((apt, index) => {
            const li = document.createElement('li');
            const text = document.createElement('span');
            text.textContent = `Hospital: ${apt.hospital}, Patient: ${apt.patientName}, Date: ${apt.date}, Time: ${apt.time}`;
            li.appendChild(text);

            const cancelBtn = document.createElement('button');
            cancelBtn.textContent = 'Cancel';
            cancelBtn.onclick = () => cancelAppointment(index);
            li.appendChild(cancelBtn);

            list.appendChild(li);
        });
    }
}

// Cancel Appointment
function cancelAppointment(index) {
    const loggedInUser = localStorage.getItem('loggedInUser');
    const userAppointmentsKey = `appointments_${loggedInUser}`;
    let appointments = JSON.parse(localStorage.getItem(userAppointmentsKey)) || [];
    appointments.splice(index, 1);
    localStorage.setItem(userAppointmentsKey, JSON.stringify(appointments));
    loadAppointments();
    alert('Appointment canceled.');
}

// Profile Functions
function createAccount() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert('Please enter username and password.');
        return;
    }

    // Simple check if account exists
    if (localStorage.getItem(username)) {
        alert('Account already exists.');
        return;
    }

    localStorage.setItem(username, password);
    alert('Account created successfully. You can now login.');
}

function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert('Please enter username and password.');
        return;
    }

    const storedPassword = localStorage.getItem(username);
    if (storedPassword === password) {
        localStorage.setItem('loggedInUser', username);
        checkLoginStatus();
        alert('Login successful.');
    } else {
        alert('Invalid username or password.');
    }
}

function logout() {
    localStorage.removeItem('loggedInUser');
    checkLoginStatus();
    alert('Logged out.');
}

function checkLoginStatus() {
    const loggedInUser = localStorage.getItem('loggedInUser');
    const form = document.getElementById('profile-form');
    const info = document.getElementById('profile-info');
    const userSpan = document.getElementById('logged-in-user');

    if (loggedInUser) {
        form.style.display = 'none';
        info.style.display = 'block';
        userSpan.textContent = loggedInUser;
    } else {
        form.style.display = 'flex';
        info.style.display = 'none';
    }
}

// Initial check on load
checkLoginStatus();

// Set initial opacity and display for welcome page
document.getElementById('welcome-page').style.opacity = '1';
document.getElementById('welcome-page').classList.add('active');