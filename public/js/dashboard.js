document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/api/user');
        if (!response.ok) {
            throw new Error('Failed to fetch user data');
        }

        const data = await response.json();
        renderDashboard(data);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('loading').textContent = 'Error loading user data. Please try logging in again.';
    }
});

function renderDashboard(data) {
    const { user, role, attributes, isFirstLogin } = data;

    // Show First Time Login Message
    if (isFirstLogin) {
        const firstTimeMsg = document.getElementById('first-time-message');
        if (firstTimeMsg) firstTimeMsg.style.display = 'block';
    }

    // Display PUID
    const puidElement = document.getElementById('user-puid');
    if (puidElement) puidElement.textContent = user.ubcEduCwlPuid;

    // Hide loading, show content
    document.getElementById('loading').style.display = 'none';
    document.getElementById('user-content').style.display = 'block';

    // Set Role Badge
    const roleBadge = document.getElementById('role-badge');
    roleBadge.textContent = `Current Role: ${role}`;
    roleBadge.classList.add(`role-${role.toLowerCase()}`);

    // Show Role Specific Content
    if (role === 'Faculty') {
        document.getElementById('faculty-portal').style.display = 'block';
    } else if (role === 'Student') {
        document.getElementById('student-center').style.display = 'block';
    } else if (role === 'Staff') {
        document.getElementById('staff-admin').style.display = 'block';
    } else {
        document.getElementById('guest-view').style.display = 'block';
    }

    // Render Attributes
    const tbody = document.getElementById('attributes-body');
    tbody.innerHTML = ''; // Clear existing

    for (const [key, value] of Object.entries(attributes)) {
        const tr = document.createElement('tr');

        const tdKey = document.createElement('td');
        tdKey.textContent = key;

        const tdValue = document.createElement('td');
        tdValue.textContent = Array.isArray(value) ? value.join(', ') : value;

        tr.appendChild(tdKey);
        tr.appendChild(tdValue);
        tbody.appendChild(tr);
    }
}
