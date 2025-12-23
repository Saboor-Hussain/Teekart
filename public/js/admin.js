if (!sessionStorage.getItem('admin_token')) {
    window.location.href = '/login.html';
}

function logout() {
    sessionStorage.removeItem('admin_token');
    window.location.href = '/login.html';
}

function showAdminToast(msg) {
    alert(msg); // Placeholder for now, can upgrade later
}
