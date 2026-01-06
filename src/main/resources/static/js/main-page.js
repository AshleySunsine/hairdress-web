document.addEventListener('DOMContentLoaded', async function() {
    clearClientNavigationData()
});

function clearClientNavigationData() {
    localStorage.removeItem('lastViewedClientId');
    localStorage.removeItem('lastViewedPage');
}

document.getElementById('clientsBtn').addEventListener('click', () => {
    window.location.href = '/main/clients-handler';
});

document.getElementById('servicesBtn').addEventListener('click', () => {
    window.location.href = '/main/service-handler';
});

document.getElementById('reportsBtn').addEventListener('click', () => {
    window.location.href = '/main/reports-handler';
});

