// Travel Explorer JavaScript Application
class TravelExplorer {
    constructor() {
        this.db = null;
        this.currentPage = 'home';
        this.destinations = [];
        this.bookings = [];
        this.init();
    }

    async init() {
        try {
            await this.initDatabase();
            this.setupEventListeners();
            this.setupNavigation();
            await this.loadInitialData();
            this.showPage('home');
            this.hideLoading();
        } catch (error) {
            console.error('Initialization error:', error);
            this.showToast('Failed to initialize application', 'error');
            this.hideLoading();
        }
    }

    // Database Setup
    async initDatabase() {
        try {
            const sqlPromise = initSqlJs({
                locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
            });
            const SQL = await sqlPromise;
            this.db = new SQL.Database();
            
            // Create tables
            this.createTables();
            this.seedData();
            
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Database initialization failed:', error);
            throw error;
        }
    }

    createTables() {
        // Destinations table
        this.db.run(`
            CREATE TABLE IF NOT EXISTS destinations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                country TEXT NOT NULL,
                region TEXT NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                rating DECIMAL(2,1) DEFAULT 0,
                image_url TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Bookings table
        this.db.run(`
            CREATE TABLE IF NOT EXISTS bookings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                destination_id INTEGER NOT NULL,
                travel_date DATE NOT NULL,
                travelers INTEGER NOT NULL,
                status TEXT DEFAULT 'pending',
                notes TEXT,
                total_cost DECIMAL(10,2),
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (destination_id) REFERENCES destinations (id)
            )
        `);

        // Users table (simple profile)
        this.db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL DEFAULT 'Travel Enthusiast',
                email TEXT NOT NULL DEFAULT 'traveler@example.com',
                total_bookings INTEGER DEFAULT 0,
                destinations_visited INTEGER DEFAULT 0,
                reviews_written INTEGER DEFAULT 0
            )
        `);

        console.log('Tables created successfully');
    }

    seedData() {
        // Check if data already exists
        const stmt = this.db.prepare("SELECT COUNT(*) as count FROM destinations");
        const result = stmt.getAsObject();
        
        if (result.count > 0) {
            console.log('Data already exists, skipping seed');
            return;
        }

        // Sample destinations
        const destinations = [
            {
                name: 'Bali, Indonesia',
                country: 'Indonesia',
                region: 'Asia',
                description: 'Tropical paradise with stunning beaches, temples, and rice terraces',
                price: 899.99,
                rating: 4.8,
                image_url: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400'
            },
            {
                name: 'Paris, France',
                country: 'France',
                region: 'Europe',
                description: 'City of lights, romance, and incredible architecture',
                price: 1299.99,
                rating: 4.9,
                image_url: 'https://media.istockphoto.com/id/924894324/photo/eiffel-tower-in-paris-france.jpg?s=2048x2048&w=is&k=20&c=frDBX8fSpCoJKQZxY6bqn-UN64njte4BHvN7h4LNxWs=',
            },
            {
                name: 'Tokyo, Japan',
                country: 'Japan',
                region: 'Asia',
                description: 'Modern metropolis blending tradition with cutting-edge technology',
                price: 1199.99,
                rating: 4.7,
                image_url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400'
            },
            {
                name: 'New York City, USA',
                country: 'United States',
                region: 'Americas',
                description: 'The city that never sleeps with iconic landmarks and Broadway shows',
                price: 999.99,
                rating: 4.6,
                image_url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400'
            },
            {
                name: 'Santorini, Greece',
                country: 'Greece',
                region: 'Europe',
                description: 'Beautiful island with white-washed buildings and stunning sunsets',
                price: 1099.99,
                rating: 4.9,
                image_url: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400'
            },
            {
                name: 'Machu Picchu, Peru',
                country: 'Peru',
                region: 'Americas',
                description: 'Ancient Incan citadel high in the Andes Mountains',
                price: 799.99,
                rating: 4.8,
                image_url: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=400'
            },
            {
                name: 'Dubai, UAE',
                country: 'UAE',
                region: 'Asia',
                description: 'Futuristic city with luxury shopping and stunning architecture',
                price: 1399.99,
                rating: 4.5,
                image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400'
            },
            {
                name: 'Cape Town, South Africa',
                country: 'South Africa',
                region: 'Africa',
                description: 'Stunning coastal city with Table Mountain and wine regions',
                price: 899.99,
                rating: 4.7,
                image_url: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=400'
            }
        ];

       const stmt1 = this.db.prepare(`
  INSERT INTO destinations (name, country, region, description, price, rating, image_url)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

destinations.forEach(dest => {
  stmt1.run([dest.name, dest.country, dest.region, dest.description, dest.price, dest.rating, dest.image_url]);
});


        // Create default user profile
        this.db.run(`
            INSERT INTO users (name, email, total_bookings, destinations_visited, reviews_written)
            VALUES ('Travel Enthusiast', 'traveler@example.com', 0, 0, 0)
        `);

        console.log('Sample data seeded successfully');
    }

    // Event Listeners Setup
    setupEventListeners() {
        // Navigation toggle for mobile
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        
        navToggle?.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Search functionality
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search-input');
        
        searchBtn?.addEventListener('click', () => this.performSearch());
        searchInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });

        // Filters
        document.getElementById('region-filter')?.addEventListener('change', (e) => {
            this.filterDestinations();
        });
        
        document.getElementById('price-filter')?.addEventListener('change', (e) => {
            this.filterDestinations();
        });

        // Booking modal
        const addBookingBtn = document.getElementById('add-booking-btn');
        const bookingModal = document.getElementById('booking-modal');
        const closeModal = bookingModal?.querySelector('.close');
        const bookingForm = document.getElementById('booking-form');

        addBookingBtn?.addEventListener('click', () => this.showBookingModal());
        closeModal?.addEventListener('click', () => this.hideBookingModal());
        bookingForm?.addEventListener('submit', (e) => this.handleBookingSubmit(e));

        // Close modal when clicking outside
        bookingModal?.addEventListener('click', (e) => {
            if (e.target === bookingModal) this.hideBookingModal();
        });

        // Profile edit
        document.getElementById('edit-profile-btn')?.addEventListener('click', () => {
            this.showToast('Profile editing feature coming soon!', 'info');
        });
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.showPage(page);
                
                // Close mobile menu
                document.getElementById('nav-menu')?.classList.remove('active');
                document.getElementById('nav-toggle')?.classList.remove('active');
            });
        });
    }

    // Navigation
    showPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        const targetPage = document.getElementById(pageName);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageName;
            
            // Update nav active state
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            document.querySelector(`[data-page="${pageName}"]`)?.classList.add('active');
            
            // Load page-specific data
            this.loadPageData(pageName);
        }
    }

    async loadPageData(pageName) {
        switch (pageName) {
            case 'home':
                await this.loadFeaturedDestinations();
                this.updateStats();
                break;
            case 'destinations':
                await this.loadAllDestinations();
                break;
            case 'bookings':
                await this.loadBookings();
                break;
            case 'profile':
                await this.loadProfile();
                break;
        }
    }

    // Data Loading Methods
    async loadInitialData() {
        this.destinations = this.getAllDestinations();
        this.bookings = this.getAllBookings();
    }

    getAllDestinations() {
        const stmt = this.db.prepare("SELECT * FROM destinations ORDER BY rating DESC");
        return stmt.getAsObject({}, (row) => row);
    }

    getAllBookings() {
        const stmt = this.db.prepare(`
            SELECT b.*, d.name as destination_name, d.image_url 
            FROM bookings b 
            JOIN destinations d ON b.destination_id = d.id 
            ORDER BY b.created_at DESC
        `);
        return stmt.getAsObject({}, (row) => row);
    }

    async loadFeaturedDestinations() {
        const stmt = this.db.prepare("SELECT * FROM destinations ORDER BY rating DESC LIMIT 6");
        const destinations = [];
        stmt.bind();
        while (stmt.step()) {
            destinations.push(stmt.getAsObject());
        }
        
        const grid = document.getElementById('featured-grid');
        if (grid) {
            grid.innerHTML = destinations.map(dest => this.createDestinationCard(dest)).join('');
            this.attachBookingListeners();
        }
    }

    async loadAllDestinations() {
        const destinations = [];
        const stmt = this.db.prepare("SELECT * FROM destinations ORDER BY name ASC");
        stmt.bind();
        while (stmt.step()) {
            destinations.push(stmt.getAsObject());
        }
        
        const grid = document.getElementById('destinations-grid');
        if (grid) {
            grid.innerHTML = destinations.map(dest => this.createDestinationCard(dest)).join('');
            this.attachBookingListeners();
        }

        // Populate booking modal dropdown
        this.populateDestinationSelect(destinations);
    }

    async loadBookings() {
        const bookings = [];
        const stmt = this.db.prepare(`
            SELECT b.*, d.name as destination_name, d.image_url 
            FROM bookings b 
            JOIN destinations d ON b.destination_id = d.id 
            ORDER BY b.created_at DESC
        `);
        stmt.bind();
        while (stmt.step()) {
            bookings.push(stmt.getAsObject());
        }
        
        const container = document.getElementById('bookings-container');
        if (container) {
            if (bookings.length === 0) {
                container.innerHTML = `
                    <div class="text-center">
                        <i class="fas fa-suitcase-rolling" style="font-size: 3rem; color: var(--text-secondary); margin-bottom: 20px;"></i>
                        <h3>No bookings yet</h3>
                        <p>Start your journey by booking your first destination!</p>
                    </div>
                `;
            } else {
                container.innerHTML = bookings.map(booking => this.createBookingCard(booking)).join('');
            }
        }
    }

    async loadProfile() {
        const stmt = this.db.prepare("SELECT * FROM users LIMIT 1");
        const user = stmt.getAsObject();
        
        if (user) {
            document.getElementById('user-name').textContent = user.name;
            document.getElementById('user-email').textContent = user.email;
            document.getElementById('profile-bookings').textContent = user.total_bookings;
            document.getElementById('profile-destinations').textContent = user.destinations_visited;
            document.getElementById('profile-reviews').textContent = user.reviews_written;
        }

        // Load recent activity
        this.loadRecentActivity();
    }

    loadRecentActivity() {
        const activities = [
            { action: 'Booked a trip to Bali, Indonesia', date: '2 days ago' },
            { action: 'Left a review for Paris, France', date: '1 week ago' },
            { action: 'Added Tokyo, Japan to wishlist', date: '2 weeks ago' }
        ];

        const activityList = document.getElementById('activity-list');
        if (activityList) {
            activityList.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <p>${activity.action}</p>
                    <small>${activity.date}</small>
                </div>
            `).join('');
        }
    }

    // UI Creation Methods
    createDestinationCard(destination) {
        const stars = '★'.repeat(Math.floor(destination.rating)) + 
                     (destination.rating % 1 !== 0 ? '☆' : '') + 
                     '☆'.repeat(5 - Math.ceil(destination.rating));

        return `
            <div class="destination-card" data-id="${destination.id}">
                <img src="${destination.image_url}" alt="${destination.name}" onerror="this.src='data:image/svg+xml,<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 400 200\\"><rect width=\\"400\\" height=\\"200\\" fill=\\"%23f0f0f0\\"/><text x=\\"50%\\" y=\\"50%\\" text-anchor=\\"middle\\" dy=\\".3em\\" fill=\\"%23999\\">${destination.name}</text></svg>'">
                <div class="card-content">
                    <h3>${destination.name}</h3>
                    <p>${destination.description}</p>
                    <div class="price">$${destination.price}</div>
                    <div class="rating">
                        <span class="stars">${stars}</span>
                        <span>(${destination.rating})</span>
                    </div>
                    <button class="book-btn" onclick="app.bookDestination(${destination.id})">
                        <i class="fas fa-plane"></i> Book Now
                    </button>
                </div>
            </div>
        `;
    }

    createBookingCard(booking) {
        const statusClass = booking.status.toLowerCase();
        return `
            <div class="booking-card">
                <div class="booking-info">
                    <h3>${booking.destination_name}</h3>
                    <p><i class="fas fa-calendar"></i> ${new Date(booking.travel_date).toLocaleDateString()}</p>
                    <p><i class="fas fa-users"></i> ${booking.travelers} traveler${booking.travelers > 1 ? 's' : ''}</p>
                    <p><i class="fas fa-dollar-sign"></i> $${booking.total_cost}</p>
                </div>
                <div class="booking-actions">
                    <span class="booking-status ${statusClass}">${booking.status}</span>
                    <button class="btn btn-secondary" onclick="app.viewBookingDetails(${booking.id})">
                        View Details
                    </button>
                </div>
            </div>
        `;
    }

    // Utility Methods
    updateStats() {
        const destinationsCount = this.db.prepare("SELECT COUNT(*) as count FROM destinations").getAsObject().count;
        const bookingsCount = this.db.prepare("SELECT COUNT(*) as count FROM bookings").getAsObject().count;
        
        document.getElementById('destinations-count').textContent = destinationsCount;
        document.getElementById('bookings-count').textContent = bookingsCount;
    }

    // Search and Filter
    performSearch() {
        const query = document.getElementById('search-input').value.toLowerCase().trim();
        if (!query) {
            this.showToast('Please enter a search term', 'error');
            return;
        }

        this.showPage('destinations');
        
        setTimeout(() => {
            const stmt = this.db.prepare(`
                SELECT * FROM destinations 
                WHERE LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(country) LIKE ?
                ORDER BY rating DESC
            `);
            
            const searchTerm = `%${query}%`;
            const results = [];
            stmt.bind([searchTerm, searchTerm, searchTerm]);
            while (stmt.step()) {
                results.push(stmt.getAsObject());
            }
            
            const grid = document.getElementById('destinations-grid');
            if (grid) {
                if (results.length === 0) {
                    grid.innerHTML = `
                        <div class="text-center" style="grid-column: 1 / -1;">
                            <h3>No destinations found</h3>
                            <p>Try searching with different keywords</p>
                        </div>
                    `;
                } else {
                    grid.innerHTML = results.map(dest => this.createDestinationCard(dest)).join('');
                    this.attachBookingListeners();
                }
            }
        }, 100);
    }

    filterDestinations() {
        const regionFilter = document.getElementById('region-filter')?.value;
        const priceFilter = document.getElementById('price-filter')?.value;
        
        let query = "SELECT * FROM destinations WHERE 1=1";
        const params = [];
        
        if (regionFilter) {
            query += " AND region = ?";
            params.push(regionFilter);
        }
        
        if (priceFilter) {
            switch (priceFilter) {
                case 'budget':
                    query += " AND price <= 500";
                    break;
                case 'mid':
                    query += " AND price > 500 AND price <= 1500";
                    break;
                case 'luxury':
                    query += " AND price > 1500";
                    break;
            }
        }
        
        query += " ORDER BY rating DESC";
        
        const stmt = this.db.prepare(query);
        const results = [];
        stmt.bind(params);
        while (stmt.step()) {
            results.push(stmt.getAsObject());
        }
        
        const grid = document.getElementById('destinations-grid');
        if (grid) {
            grid.innerHTML = results.map(dest => this.createDestinationCard(dest)).join('');
            this.attachBookingListeners();
        }
    }

    // Booking Methods
    bookDestination(destinationId) {
        const stmt = this.db.prepare("SELECT * FROM destinations WHERE id = ?");
        stmt.bind([destinationId]);
        
        if (stmt.step()) {
            const destination = stmt.getAsObject();
            this.showBookingModal(destination);
        }
    }

    showBookingModal(destination = null) {
        const modal = document.getElementById('booking-modal');
        const destinationSelect = document.getElementById('destination-select');
        
        if (destination && destinationSelect) {
            destinationSelect.value = destination.id;
            destinationSelect.disabled = true;
        } else if (destinationSelect) {
            destinationSelect.disabled = false;
        }
        
        modal?.classList.add('show');
    }

    hideBookingModal() {
        document.getElementById('booking-modal')?.classList.remove('show');
        document.getElementById('booking-form')?.reset();
        document.getElementById('destination-select').disabled = false;
    }

    handleBookingSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const destinationId = document.getElementById('destination-select').value;
        const travelDate = document.getElementById('travel-date').value;
        const travelers = parseInt(document.getElementById('travelers').value);
        const notes = document.getElementById('notes').value;
        
        if (!destinationId || !travelDate || !travelers) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }
        
        // Get destination price
        const stmt = this.db.prepare("SELECT price FROM destinations WHERE id = ?");
        stmt.bind([destinationId]);
        
        if (stmt.step()) {
            const destination = stmt.getAsObject();
            const totalCost = destination.price * travelers;
            
            // Insert booking
            const insertStmt = this.db.prepare(`
                INSERT INTO bookings (destination_id, travel_date, travelers, notes, total_cost, status)
                VALUES (?, ?, ?, ?, ?, 'confirmed')
            `);
            insertStmt.run([destinationId, travelDate, travelers, notes, totalCost]);
            
            // Update user stats
            this.updateUserStats();
            
            this.hideBookingModal();
            this.showToast('Booking confirmed successfully!', 'success');
            
            if (this.currentPage === 'bookings') {
                this.loadBookings();
            }
        }
    }

    updateUserStats() {
        const bookingCount = this.db.prepare("SELECT COUNT(*) as count FROM bookings").getAsObject().count;
        const destinationCount = this.db.prepare("SELECT COUNT(DISTINCT destination_id) as count FROM bookings").getAsObject().count;
        
        this.db.run(`
            UPDATE users SET 
            total_bookings = ?,
            destinations_visited = ?
            WHERE id = 1
        `, [bookingCount, destinationCount]);
    }

    populateDestinationSelect(destinations) {
        const select = document.getElementById('destination-select');
        if (select) {
            select.innerHTML = '<option value="">Select a destination</option>' +
                destinations.map(dest => 
                    `<option value="${dest.id}">${dest.name} - $${dest.price}</option>`
                ).join('');
        }
    }

    attachBookingListeners() {
        // This method ensures booking buttons work after dynamic content loading
        document.querySelectorAll('.book-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = btn.closest('.destination-card');
                const destinationId = card?.getAttribute('data-id');
                if (destinationId) {
                    this.bookDestination(parseInt(destinationId));
                }
            });
        });
    }

    viewBookingDetails(bookingId) {
        this.showToast('Booking details feature coming soon!', 'info');
    }

    // UI Helper Methods
    showLoading() {
        document.getElementById('loading')?.classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading')?.classList.add('hidden');
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.remove();
        }, 5000);
        
        // Click to dismiss
        toast.addEventListener('click', () => toast.remove());
    }

    getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            info: 'info-circle',
            warning: 'exclamation-triangle'
        };
        return icons[type] || 'info-circle';
    }
}

// Initialize the application when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TravelExplorer();
});

// Global functions for onclick handlers
window.app = {
    bookDestination: (id) => app?.bookDestination(id),
    viewBookingDetails: (id) => app?.viewBookingDetails(id)
};