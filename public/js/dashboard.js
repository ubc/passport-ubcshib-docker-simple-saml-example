document.addEventListener('DOMContentLoaded', async () => {
    // Mobile Menu Logic
    const menuToggle = document.getElementById('menu-toggle');
    const menuClose = document.getElementById('menu-close');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    function toggleMenu() {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        // Show close button on mobile when open
        if (window.innerWidth <= 768) {
            menuClose.style.display = sidebar.classList.contains('active') ? 'block' : 'none';
        }
    }

    if (menuToggle) menuToggle.addEventListener('click', toggleMenu);
    if (menuClose) menuClose.addEventListener('click', toggleMenu);
    if (overlay) overlay.addEventListener('click', toggleMenu);

    try {
        const response = await fetch('/api/user');
        if (!response.ok) {
            if (response.status === 401) {
                window.location.href = '/login';
                return;
            }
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

    // 1. Update Header
    document.getElementById('user-name').textContent = user.displayName || 'User';

    // 2. Render Sidebar Menu
    renderMenu(role);

    // 3. Apply Role-Based Sidebar & Header Color
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.add(`sidebar-${role.toLowerCase()}`);

    const header = document.querySelector('.header-bar');
    if (header) {
        header.classList.add(`role-${role.toLowerCase()}`);
    }

    // 4. Render Role-Specific Content
    renderRoleContent(role);

    // 5. Update Profile Info
    document.getElementById('display-name').textContent = user.displayName;
    document.getElementById('user-email').textContent = user.email;
    document.getElementById('user-puid').textContent = user.ubcEduCwlPuid;

    const roleBadge = document.getElementById('role-badge');
    roleBadge.textContent = role;
    roleBadge.className = `role-badge role-${role.toLowerCase()}`;

    // 6. Show First Time Message
    if (isFirstLogin) {
        document.getElementById('first-time-message').style.display = 'block';
    }

    // 7. Render Attributes
    const tbody = document.getElementById('attributes-body');
    tbody.innerHTML = '';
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

    // 8. Show Dashboard
    document.getElementById('loading').style.display = 'none';
    document.getElementById('dashboard-content').style.display = 'block';
}

function renderMenu(role) {
    const menu = document.getElementById('nav-menu');
    menu.innerHTML = '';

    // Common Items
    addMenuItem(menu, 'Dashboard', '/dashboard', true); // Active and clickable

    // Role Specific Items
    if (role === 'Student') {
        addMenuItem(menu, 'My Grades', '#');
        addMenuItem(menu, 'Course Schedule', '#');
        addMenuItem(menu, 'Library Account', '#');
    } else if (role === 'Faculty') {
        addMenuItem(menu, 'Class Lists', '#');
        addMenuItem(menu, 'Grading Portal', '#');
        addMenuItem(menu, 'Research Grants', '#');
    } else if (role === 'Staff') {
        addMenuItem(menu, 'HR Portal', '#');
        addMenuItem(menu, 'Department Directory', '#');
        addMenuItem(menu, 'Admin Tools', '#');
    }

    addMenuItem(menu, 'Settings', '#');
}

function addMenuItem(parent, text, href, isActive = false) {
    const li = document.createElement('li');
    li.className = 'nav-item';
    const a = document.createElement('a');
    a.className = `nav-link ${isActive ? 'active' : ''}`;
    a.href = href;
    a.textContent = text;

    // If it's a fake link (#), it will have cursor: not-allowed from CSS
    // If it's a real link (like Dashboard), we override it in CSS or here

    li.appendChild(a);
    parent.appendChild(li);
}

function renderRoleContent(role) {
    const container = document.getElementById('role-content-area');
    container.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'card';

    let title = 'Welcome';
    let content = 'Welcome to the UBC Auth Demo.';

    if (role === 'Student') {
        title = 'Student Center';
        content = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px;">
                    <h4>Current Term</h4>
                    <p><strong>CPSC 110:</strong> A (92%)</p>
                    <p><strong>MATH 100:</strong> B+ (78%)</p>
                </div>
                <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px;">
                    <h4>Upcoming Classes</h4>
                    <p>Mon 10:00 AM - CPSC 110</p>
                    <p>Mon 2:00 PM - MATH 100</p>
                </div>
            </div>
        `;
    } else if (role === 'Faculty') {
        title = 'Faculty Portal';
        content = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px;">
                    <h4>Active Courses</h4>
                    <p><strong>CPSC 310:</strong> 142 Students</p>
                    <p><strong>CPSC 410:</strong> 85 Students</p>
                </div>
                <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px;">
                    <h4>Pending Actions</h4>
                    <p>⚠️ 5 Grade Change Requests</p>
                    <p>📝 12 Grant Applications</p>
                </div>
            </div>
        `;
    } else if (role === 'Staff') {
        title = 'Staff Dashboard';
        content = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px;">
                    <h4>Department News</h4>
                    <p>Town Hall meeting on Friday.</p>
                    <p>New expense policy effective immediately.</p>
                </div>
                <div style="background: #f5f5f5; padding: 1rem; border-radius: 4px;">
                    <h4>Quick Links</h4>
                    <p>🔗 Submit Expense Report</p>
                    <p>🔗 Book Meeting Room</p>
                </div>
            </div>
        `;
    }

    card.innerHTML = `
        <h2 style="margin-top: 0; border-bottom: 1px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem;">${title}</h2>
        ${content}
    `;
    container.appendChild(card);
}
