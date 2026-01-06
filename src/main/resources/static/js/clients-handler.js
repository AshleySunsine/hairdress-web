// clients-handeler.js
// Страница управления клиентами

document.getElementById('addClientBtn').addEventListener('click', () => {
    window.location.href = '/clients-handler/client-create-page';
});

document.getElementById('listClientsBtn').addEventListener('click', () => {
    clearClientNavigationData();
    window.location.href = '/clients-handler/client-list-page';
});

document.getElementById('backBtn').addEventListener('click', () => {
    window.location.href = '/';
});

function clearClientNavigationData() {
    localStorage.removeItem('lastViewedClientId');
    localStorage.removeItem('lastViewedPage');
}