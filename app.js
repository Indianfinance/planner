// Advanced Planner & Journal App - Complete Implementation with Fixed Event Listeners
class PlannerApp {
    constructor() {
        this.currentView = 'dashboard';
        this.currentDate = new Date();
        this.selectedDate = null;
        this.fabMenuOpen = false;
        this.selectedMood = 'calm';
        this.selectedIcon = 'water_drop';
        this.searchActive = false;
        this.currentFilter = 'all';
        this.editingEntry = null;
        this.charts = {};
        this.confirmCallback = null;
        
        // Initialize data from localStorage or defaults
        this.loadData();
        
        console.log('PlannerApp initialized');
    }
    
    // Data Management
    loadData() {
        try {
            this.entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
            this.habits = JSON.parse(localStorage.getItem('habits')) || this.getDefaultHabits();
            this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
            this.goals = JSON.parse(localStorage.getItem('goals')) || this.getDefaultGoals();
            console.log('Data loaded from localStorage');
        } catch (error) {
            console.error('Error loading data:', error);
            this.resetToDefaults();
        }
    }
    
    saveData() {
        try {
            localStorage.setItem('journalEntries', JSON.stringify(this.entries));
            localStorage.setItem('habits', JSON.stringify(this.habits));
            localStorage.setItem('tasks', JSON.stringify(this.tasks));
            localStorage.setItem('goals', JSON.stringify(this.goals));
            console.log('Data saved to localStorage');
        } catch (error) {
            console.error('Error saving data:', error);
            this.showNotification('Error saving data', 'error');
        }
    }
    
    resetToDefaults() {
        this.entries = [];
        this.habits = this.getDefaultHabits();
        this.tasks = [];
        this.goals = this.getDefaultGoals();
        this.saveData();
    }
    
    getDefaultHabits() {
        return [
            { id: 1, name: 'Drink Water', icon: '💧', completed: false, streak: 0, completedDates: [] },
            { id: 2, name: 'Exercise', icon: '💪', completed: false, streak: 1, completedDates: [] },
            { id: 3, name: 'Read', icon: '📚', completed: false, streak: 2, completedDates: [] },
            { id: 4, name: 'Sleep 8h', icon: '😴', completed: false, streak: 0, completedDates: [] }
        ];
    }
    
    getDefaultGoals() {
        return [
            {
                id: 1,
                title: 'Read 12 books this year',
                description: 'Complete 12 books by end of year',
                target: 12,
                current: 3,
                deadline: '2025-12-31',
                category: 'learning'
            },
            {
                id: 2,
                title: 'Daily meditation practice',
                description: 'Meditate for 10 minutes daily',
                target: 365,
                current: 89,
                deadline: '2025-12-31',
                category: 'health'
            }
        ];
    }
    
    // App Initialization
    init() {
        console.log('Starting app initialization...');
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupApp();
            });
        } else {
            this.setupApp();
        }
    }
    
    setupApp() {
        console.log('Setting up app components...');
        
        try {
            this.setupEventListeners();
            this.setupDashboardSchedule(); // CRITICAL: Called as required
            this.updateDateTime();
            this.updateDashboard();
            this.generateCalendar();
            this.renderAllViews();
            this.showView('dashboard');
            
            // Initialize charts after a delay
            setTimeout(() => {
                this.initializeCharts();
            }, 500);
            
            console.log('App setup complete!');
        } catch (error) {
            console.error('Error in setupApp:', error);
        }
    }
    
    // CRITICAL FUNCTION: Setup Today's Schedule functionality
    setupDashboardSchedule() {
        console.log('Setting up dashboard schedule functionality...');
        
        try {
            // Add Today Entry button event listener
            const addTodayEntryBtn = document.getElementById('addTodayEntry');
            if (addTodayEntryBtn) {
                console.log('Found addTodayEntry button, attaching listener');
                addTodayEntryBtn.addEventListener('click', (e) => {
                    console.log('Add Today Entry clicked');
                    e.preventDefault();
                    e.stopPropagation();
                    this.openEntryModal(null, true); // true indicates it's for today
                });
            } else {
                console.error('addTodayEntry button not found');
            }
            
            console.log('Dashboard schedule setup complete');
        } catch (error) {
            console.error('Error in setupDashboardSchedule:', error);
        }
    }
    
    // CRITICAL FUNCTION: Render Today's Schedule
    renderTodaySchedule() {
        const container = document.getElementById('todayScheduleList');
        if (!container) return;
        
        console.log('Rendering today\'s schedule...');
        
        // Filter entries for today
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = this.entries.filter(entry => entry.date === today);
        
        if (todayEntries.length === 0) {
            container.innerHTML = this.getEmptyStateHTML('event', 'No entries for today', 'Add your first entry for today');
            return;
        }
        
        // Sort by created time
        todayEntries.sort((a, b) => new Date(a.created) - new Date(b.created));
        
        container.innerHTML = todayEntries.map(entry => `
            <div class="schedule-item" data-id="${entry.id}">
                <div class="schedule-time">${this.formatTime(entry.created)}</div>
                <div class="schedule-content">
                    <h4 class="title-medium">${entry.title}</h4>
                    <p class="body-small">${entry.preview}</p>
                </div>
                <div class="schedule-mood">${this.getMoodEmoji(entry.mood)}</div>
                <div class="schedule-actions">
                    <button class="icon-button edit-schedule-btn" data-entry-id="${entry.id}" title="Edit entry">
                        <span class="material-icons-round">edit</span>
                    </button>
                    <button class="icon-button delete-schedule-btn" data-entry-id="${entry.id}" title="Delete entry">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add click listeners for schedule items
        container.querySelectorAll('.schedule-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.schedule-actions')) {
                    const entryId = parseInt(item.getAttribute('data-id'));
                    this.editScheduleEntry(entryId);
                }
            });
        });
        
        // Add click listeners for action buttons
        container.querySelectorAll('.edit-schedule-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const entryId = parseInt(btn.getAttribute('data-entry-id'));
                this.editScheduleEntry(entryId);
            });
        });
        
        container.querySelectorAll('.delete-schedule-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const entryId = parseInt(btn.getAttribute('data-entry-id'));
                this.deleteScheduleEntry(entryId);
            });
        });
        
        console.log(`Rendered ${todayEntries.length} schedule items for today`);
    }
    
    // CRITICAL FUNCTION: Delete Schedule Entry with confirmation
    deleteScheduleEntry(entryId) {
        const entry = this.entries.find(e => e.id === entryId);
        if (!entry) return;
        
        this.showConfirmation(
            'Delete Entry',
            `Are you sure you want to delete "${entry.title}"?`,
            () => {
                this.entries = this.entries.filter(e => e.id !== entryId);
                this.saveData();
                this.renderTodaySchedule(); // Update today's schedule
                this.renderJournalEntries(); // Update journal view
                this.updateStats(); // Update dashboard stats
                this.showNotification('Entry deleted successfully');
            }
        );
    }
    
    // CRITICAL FUNCTION: Edit Schedule Entry
    editScheduleEntry(entryId) {
        const entry = this.entries.find(e => e.id === entryId);
        if (entry) {
            this.editingEntry = entry;
            this.openEntryModal(entry);
        }
    }
    
    // Event Listeners Setup
    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        try {
            // Navigation
            this.setupNavigation();
            
            // Search functionality
            this.setupSearch();
            
            // FAB and modals
            this.setupFAB();
            this.setupModals();
            
            // Interactive elements
            this.setupInteractiveElements();
            
            // Calendar
            this.setupCalendar();
            
            // Profile actions
            this.setupProfileActions();
            
            // Global listeners
            this.setupGlobalListeners();
            
            console.log('All event listeners setup complete');
        } catch (error) {
            console.error('Error setting up event listeners:', error);
        }
    }
    
    setupNavigation() {
        console.log('Setting up navigation...');
        try {
            const navItems = document.querySelectorAll('.nav-item');
            console.log(`Found ${navItems.length} nav items`);
            
            navItems.forEach(item => {
                const viewName = item.getAttribute('data-view');
                console.log(`Setting up navigation for ${viewName}`);
                
                item.addEventListener('click', (e) => {
                    console.log(`Navigation clicked: ${viewName}`);
                    e.preventDefault();
                    e.stopPropagation();
                    this.showView(viewName);
                    this.setActiveNavItem(item);
                });
            });
            
            // Profile button in header
            const profileBtn = document.getElementById('profileBtn');
            if (profileBtn) {
                profileBtn.addEventListener('click', (e) => {
                    console.log('Profile button clicked');
                    e.preventDefault();
                    this.showView('profile');
                });
            }
        } catch (error) {
            console.error('Error setting up navigation:', error);
        }
    }
    
    setupSearch() {
        try {
            const searchBtn = document.getElementById('searchBtn');
            const searchInput = document.getElementById('searchInput');
            const clearSearch = document.getElementById('clearSearch');
            
            if (searchBtn) {
                searchBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.toggleSearch();
                });
            }
            
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    this.handleSearch(e.target.value);
                });
            }
            
            if (clearSearch) {
                clearSearch.addEventListener('click', (e) => {
                    e.preventDefault();
                    searchInput.value = '';
                    this.handleSearch('');
                });
            }
        } catch (error) {
            console.error('Error setting up search:', error);
        }
    }
    
    toggleSearch() {
        this.searchActive = !this.searchActive;
        const searchContainer = document.getElementById('searchContainer');
        const contentContainer = document.querySelector('.content-container');
        
        if (this.searchActive) {
            searchContainer.classList.remove('hidden');
            contentContainer.classList.add('with-search');
            document.getElementById('searchInput').focus();
        } else {
            searchContainer.classList.add('hidden');
            contentContainer.classList.remove('with-search');
            document.getElementById('searchInput').value = '';
            this.handleSearch('');
        }
    }
    
    handleSearch(query) {
        const lowerQuery = query.toLowerCase();
        
        if (this.currentView === 'journal') {
            this.renderJournalEntries(lowerQuery);
        } else if (this.currentView === 'planning') {
            this.renderTasks(lowerQuery);
        }
    }
    
    setupFAB() {
        console.log('Setting up FAB...');
        try {
            const fab = document.getElementById('fab');
            
            if (fab) {
                console.log('Found FAB, attaching listener');
                fab.addEventListener('click', (e) => {
                    console.log('FAB clicked');
                    e.preventDefault();
                    e.stopPropagation();
                    this.toggleFabMenu();
                });
            }
            
            // FAB options
            const fabOptions = document.querySelectorAll('.fab-option');
            console.log(`Found ${fabOptions.length} FAB options`);
            
            fabOptions.forEach(option => {
                const action = option.getAttribute('data-action');
                option.addEventListener('click', (e) => {
                    console.log(`FAB option clicked: ${action}`);
                    e.preventDefault();
                    e.stopPropagation();
                    this.handleFabAction(action);
                    this.closeFabMenu();
                });
            });
        } catch (error) {
            console.error('Error setting up FAB:', error);
        }
    }
    
    toggleFabMenu() {
        if (this.fabMenuOpen) {
            this.closeFabMenu();
        } else {
            this.openFabMenu();
        }
    }
    
    openFabMenu() {
        const fab = document.getElementById('fab');
        const fabMenu = document.getElementById('fabMenu');
        
        if (fab && fabMenu) {
            fab.classList.add('active');
            fabMenu.classList.remove('hidden');
            fabMenu.classList.add('active');
            this.fabMenuOpen = true;
        }
    }
    
    closeFabMenu() {
        const fab = document.getElementById('fab');
        const fabMenu = document.getElementById('fabMenu');
        
        if (fab && fabMenu) {
            fab.classList.remove('active');
            fabMenu.classList.remove('active');
            setTimeout(() => {
                fabMenu.classList.add('hidden');
            }, 300);
            this.fabMenuOpen = false;
        }
    }
    
    handleFabAction(action) {
        switch (action) {
            case 'new-entry':
                this.openEntryModal();
                break;
            case 'new-task':
                this.openTaskModal();
                break;
            case 'new-habit':
                this.openHabitModal();
                break;
            default:
                console.warn('Unknown FAB action:', action);
        }
    }
    
    setupModals() {
        try {
            // Entry Modal
            this.setupEntryModal();
            this.setupTaskModal();
            this.setupHabitModal();
            this.setupGoalModal();
            this.setupConfirmModal();
        } catch (error) {
            console.error('Error setting up modals:', error);
        }
    }
    
    setupEntryModal() {
        try {
            const modal = document.getElementById('entryModal');
            const closeBtn = document.getElementById('closeEntryModal');
            const cancelBtn = document.getElementById('cancelEntry');
            const saveBtn = document.getElementById('saveEntry');
            const backdrop = modal?.querySelector('.modal-backdrop');
            const contentTextarea = document.getElementById('entryContent');
            
            if (closeBtn) {
                closeBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.closeEntryModal();
                });
            }
            if (cancelBtn) {
                cancelBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.closeEntryModal();
                });
            }
            if (saveBtn) {
                saveBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.saveEntry();
                });
            }
            if (backdrop) {
                backdrop.addEventListener('click', () => this.closeEntryModal());
            }
            
            // Mood selection
            const moodButtons = document.querySelectorAll('.mood-btn');
            moodButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
                    e.currentTarget.classList.add('selected');
                    this.selectedMood = e.currentTarget.getAttribute('data-mood');
                });
            });
            
            // Word count
            if (contentTextarea) {
                contentTextarea.addEventListener('input', () => {
                    this.updateWordCount();
                });
            }
            
            // New Entry button in journal view
            const newEntryBtn = document.getElementById('newEntryBtn');
            if (newEntryBtn) {
                newEntryBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.openEntryModal();
                });
            }
        } catch (error) {
            console.error('Error setting up entry modal:', error);
        }
    }
    
    setupTaskModal() {
        try {
            const modal = document.getElementById('taskModal');
            const closeBtn = document.getElementById('closeTaskModal');
            const cancelBtn = document.getElementById('cancelTask');
            const saveBtn = document.getElementById('saveTask');
            const backdrop = modal?.querySelector('.modal-backdrop');
            
            if (closeBtn) closeBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeTaskModal(); });
            if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeTaskModal(); });
            if (saveBtn) saveBtn.addEventListener('click', (e) => { e.preventDefault(); this.saveTask(); });
            if (backdrop) backdrop.addEventListener('click', () => this.closeTaskModal());
            
            const addTaskBtn = document.getElementById('addTaskBtn');
            if (addTaskBtn) {
                addTaskBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.openTaskModal();
                });
            }
        } catch (error) {
            console.error('Error setting up task modal:', error);
        }
    }
    
    setupHabitModal() {
        try {
            const modal = document.getElementById('habitModal');
            const closeBtn = document.getElementById('closeHabitModal');
            const cancelBtn = document.getElementById('cancelHabit');
            const saveBtn = document.getElementById('saveHabit');
            const backdrop = modal?.querySelector('.modal-backdrop');
            
            if (closeBtn) closeBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeHabitModal(); });
            if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeHabitModal(); });
            if (saveBtn) saveBtn.addEventListener('click', (e) => { e.preventDefault(); this.saveHabit(); });
            if (backdrop) backdrop.addEventListener('click', () => this.closeHabitModal());
            
            // Icon selection
            const iconOptions = document.querySelectorAll('.icon-option');
            iconOptions.forEach(option => {
                option.addEventListener('click', (e) => {
                    e.preventDefault();
                    document.querySelectorAll('.icon-option').forEach(o => o.classList.remove('selected'));
                    e.currentTarget.classList.add('selected');
                    this.selectedIcon = e.currentTarget.getAttribute('data-icon');
                });
            });
            
            const addHabitBtn = document.getElementById('addHabitBtn');
            if (addHabitBtn) {
                console.log('Found addHabitBtn, attaching listener');
                addHabitBtn.addEventListener('click', (e) => {
                    console.log('Add habit clicked');
                    e.preventDefault();
                    this.openHabitModal();
                });
            }
        } catch (error) {
            console.error('Error setting up habit modal:', error);
        }
    }
    
    setupGoalModal() {
        try {
            const modal = document.getElementById('goalModal');
            const closeBtn = document.getElementById('closeGoalModal');
            const cancelBtn = document.getElementById('cancelGoal');
            const saveBtn = document.getElementById('saveGoal');
            const backdrop = modal?.querySelector('.modal-backdrop');
            
            if (closeBtn) closeBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeGoalModal(); });
            if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeGoalModal(); });
            if (saveBtn) saveBtn.addEventListener('click', (e) => { e.preventDefault(); this.saveGoal(); });
            if (backdrop) backdrop.addEventListener('click', () => this.closeGoalModal());
            
            const addGoalBtn = document.getElementById('addGoalBtn');
            if (addGoalBtn) {
                addGoalBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.openGoalModal();
                });
            }
        } catch (error) {
            console.error('Error setting up goal modal:', error);
        }
    }
    
    setupConfirmModal() {
        try {
            const modal = document.getElementById('confirmModal');
            const closeBtn = document.getElementById('closeConfirmModal');
            const cancelBtn = document.getElementById('confirmCancel');
            const confirmBtn = document.getElementById('confirmAction');
            const backdrop = modal?.querySelector('.modal-backdrop');
            
            if (closeBtn) closeBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeConfirmModal(); });
            if (cancelBtn) cancelBtn.addEventListener('click', (e) => { e.preventDefault(); this.closeConfirmModal(); });
            if (backdrop) backdrop.addEventListener('click', () => this.closeConfirmModal());
            
            if (confirmBtn) {
                confirmBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (this.confirmCallback) {
                        this.confirmCallback();
                        this.confirmCallback = null;
                    }
                    this.closeConfirmModal();
                });
            }
        } catch (error) {
            console.error('Error setting up confirm modal:', error);
        }
    }
    
    setupInteractiveElements() {
        try {
            // Filter functionality
            const filterBtn = document.getElementById('filterBtn');
            if (filterBtn) {
                filterBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.toggleFilter();
                });
            }
            
            // Filter chips
            const filterChips = document.querySelectorAll('.filter-chip');
            filterChips.forEach(chip => {
                chip.addEventListener('click', (e) => {
                    e.preventDefault();
                    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                    e.currentTarget.classList.add('active');
                    this.currentFilter = e.currentTarget.getAttribute('data-filter');
                    this.renderJournalEntries();
                });
            });
        } catch (error) {
            console.error('Error setting up interactive elements:', error);
        }
    }
    
    toggleFilter() {
        const filterContainer = document.getElementById('filterContainer');
        if (filterContainer) {
            filterContainer.classList.toggle('hidden');
        }
    }
    
    setupCalendar() {
        try {
            const prevMonth = document.getElementById('prevMonth');
            const nextMonth = document.getElementById('nextMonth');
            const todayBtn = document.getElementById('todayBtn');
            
            if (prevMonth) {
                prevMonth.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.currentDate.setMonth(this.currentDate.getMonth() - 1);
                    this.generateCalendar();
                });
            }
            
            if (nextMonth) {
                nextMonth.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.currentDate.setMonth(this.currentDate.getMonth() + 1);
                    this.generateCalendar();
                });
            }
            
            if (todayBtn) {
                todayBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.currentDate = new Date();
                    this.generateCalendar();
                });
            }
        } catch (error) {
            console.error('Error setting up calendar:', error);
        }
    }
    
    setupProfileActions() {
        try {
            const exportBtn = document.getElementById('exportDataBtn');
            const importBtn = document.getElementById('importDataBtn');
            const clearBtn = document.getElementById('clearDataBtn');
            const importFile = document.getElementById('importFile');
            
            if (exportBtn) {
                exportBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.exportData();
                });
            }
            
            if (importBtn) {
                importBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    importFile?.click();
                });
            }
            
            if (importFile) {
                importFile.addEventListener('change', (e) => this.importData(e));
            }
            
            if (clearBtn) {
                clearBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.clearAllData();
                });
            }
        } catch (error) {
            console.error('Error setting up profile actions:', error);
        }
    }
    
    setupGlobalListeners() {
        try {
            // Close FAB menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.fab') && !e.target.closest('.fab-menu') && this.fabMenuOpen) {
                    this.closeFabMenu();
                }
            });
            
            // Keyboard shortcuts
            document.addEventListener('keydown', (e) => {
                this.handleKeyboardShortcuts(e);
            });
        } catch (error) {
            console.error('Error setting up global listeners:', error);
        }
    }
    
    handleKeyboardShortcuts(e) {
        if (e.key === 'Escape') {
            this.closeAllModals();
            if (this.fabMenuOpen) this.closeFabMenu();
            if (this.searchActive) this.toggleSearch();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.toggleSearch();
        }
        
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.openEntryModal();
        }
    }
    
    // View Management
    showView(viewName) {
        console.log('Switching to view:', viewName);
        
        try {
            // Hide all views
            document.querySelectorAll('.view').forEach(view => {
                view.classList.remove('active');
            });
            
            // Show target view
            const targetView = document.getElementById(viewName);
            if (targetView) {
                targetView.classList.add('active');
                this.currentView = viewName;
                
                // View-specific updates
                this.handleViewSpecificUpdates(viewName);
                
                // Animate view transition
                setTimeout(() => {
                    this.animateViewTransition(targetView);
                }, 50);
            }
        } catch (error) {
            console.error('Error showing view:', error);
        }
    }
    
    handleViewSpecificUpdates(viewName) {
        switch (viewName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'journal':
                this.renderJournalEntries();
                break;
            case 'calendar':
                this.generateCalendar();
                break;
            case 'planning':
                this.renderGoals();
                this.renderTasks();
                break;
            case 'analytics':
                setTimeout(() => this.updateCharts(), 300);
                break;
            case 'profile':
                this.updateProfileStats();
                break;
        }
    }
    
    setActiveNavItem(activeItem) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        activeItem.classList.add('active');
        this.addRippleEffect(activeItem);
    }
    
    renderAllViews() {
        this.updateDashboard();
        this.renderJournalEntries();
        this.renderHabits();
        this.renderGoals();
        this.renderTasks();
        this.updateProfileStats();
    }
    
    // Dashboard Management
    updateDashboard() {
        this.updateDateTime();
        this.updateStats();
        this.renderHabits();
        this.renderTodaySchedule(); // CRITICAL: Called as required
    }
    
    updateDateTime() {
        const now = new Date();
        const greeting = this.getGreeting();
        const dateString = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const greetingElement = document.getElementById('greetingText');
        const dateElement = document.getElementById('dateDisplay');
        
        if (greetingElement) greetingElement.textContent = greeting;
        if (dateElement) dateElement.textContent = dateString;
    }
    
    getGreeting() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    }
    
    updateStats() {
        // Entries this week
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekEntries = this.entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= weekStart;
        });
        
        // Average mood
        const moodValues = { happy: 10, excited: 9, calm: 8, sad: 4, angry: 2 };
        const totalMood = this.entries.reduce((sum, entry) => {
            return sum + (moodValues[entry.mood] || 6);
        }, 0);
        const avgMood = this.entries.length > 0 ? (totalMood / this.entries.length).toFixed(1) : 0;
        
        // Habits completed today
        const completedHabits = this.habits.filter(habit => habit.completed).length;
        
        // Update DOM
        const entriesCount = document.getElementById('entriesCount');
        const averageMood = document.getElementById('averageMood');
        const habitsCompleted = document.getElementById('habitsCompleted');
        
        if (entriesCount) entriesCount.textContent = weekEntries.length;
        if (averageMood) averageMood.textContent = avgMood;
        if (habitsCompleted) habitsCompleted.textContent = completedHabits;
    }
    
    // Habits Management
    renderHabits() {
        const container = document.getElementById('habitGrid');
        if (!container) return;
        
        if (this.habits.length === 0) {
            container.innerHTML = this.getEmptyStateHTML('repeat', 'No habits yet', 'Create your first habit to start tracking');
            return;
        }
        
        container.innerHTML = this.habits.map(habit => `
            <div class="habit-item ${habit.completed ? 'completed' : ''}" data-id="${habit.id}">
                <span class="habit-icon">${habit.icon}</span>
                <span class="habit-label">${habit.name}</span>
                <span class="habit-streak">${habit.streak} days</span>
                <button class="habit-delete" data-habit-id="${habit.id}">
                    <span class="material-icons-round">close</span>
                </button>
            </div>
        `).join('');
        
        // Add click listeners for habit completion
        container.querySelectorAll('.habit-item').forEach(item => {
            const habitId = parseInt(item.getAttribute('data-id'));
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.habit-delete')) {
                    this.toggleHabit(habitId);
                }
            });
        });
        
        // Add delete listeners
        container.querySelectorAll('.habit-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const habitId = parseInt(btn.getAttribute('data-habit-id'));
                this.deleteHabit(habitId);
            });
        });
    }
    
    toggleHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;
        
        const today = new Date().toISOString().split('T')[0];
        
        if (habit.completed) {
            habit.completed = false;
            habit.completedDates = habit.completedDates.filter(date => date !== today);
            if (habit.streak > 0) habit.streak--;
        } else {
            habit.completed = true;
            if (!habit.completedDates.includes(today)) {
                habit.completedDates.push(today);
            }
            habit.streak++;
            this.showNotification(`Great job! ${habit.name} completed! 🌟`);
        }
        
        this.saveData();
        this.renderHabits();
        this.updateStats();
    }
    
    deleteHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        if (!habit) return;
        
        this.showConfirmation(
            'Delete Habit',
            `Are you sure you want to delete "${habit.name}"?`,
            () => {
                this.habits = this.habits.filter(h => h.id !== habitId);
                this.saveData();
                this.renderHabits();
                this.updateStats();
                this.showNotification('Habit deleted');
            }
        );
    }
    
    // Journal Management
    renderJournalEntries(searchQuery = '') {
        const container = document.getElementById('journalEntriesList');
        if (!container) return;
        
        let filteredEntries = this.entries;
        
        // Apply search filter
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            filteredEntries = filteredEntries.filter(entry =>
                entry.title.toLowerCase().includes(lowerQuery) ||
                entry.content.toLowerCase().includes(lowerQuery)
            );
        }
        
        // Apply mood filter
        if (this.currentFilter !== 'all') {
            filteredEntries = filteredEntries.filter(entry => entry.mood === this.currentFilter);
        }
        
        // Sort by date (newest first)
        filteredEntries.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (filteredEntries.length === 0) {
            const message = searchQuery ? 'No entries found' : 'No journal entries yet';
            const subtitle = searchQuery ? 'Try adjusting your search' : 'Write your first journal entry to get started';
            container.innerHTML = this.getEmptyStateHTML('book', message, subtitle);
            return;
        }
        
        container.innerHTML = filteredEntries.map(entry => `
            <div class="journal-entry-card" data-id="${entry.id}">
                <div class="entry-header">
                    <h3 class="title-medium">${entry.title}</h3>
                    <span class="entry-date body-small">${this.formatDate(entry.date)}</span>
                </div>
                <p class="entry-preview body-medium">${entry.preview}</p>
                <div class="entry-meta">
                    <span class="mood-indicator">${this.getMoodEmoji(entry.mood)}</span>
                    <span class="word-count body-small">${entry.wordCount} words</span>
                </div>
                <div class="entry-actions">
                    <button class="icon-button edit-entry-btn" data-entry-id="${entry.id}">
                        <span class="material-icons-round">edit</span>
                    </button>
                    <button class="icon-button delete-entry-btn" data-entry-id="${entry.id}">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add click listeners
        container.querySelectorAll('.journal-entry-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.entry-actions')) {
                    const entryId = parseInt(card.getAttribute('data-id'));
                    this.viewEntry(entryId);
                }
            });
        });
        
        // Add action button listeners
        container.querySelectorAll('.edit-entry-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const entryId = parseInt(btn.getAttribute('data-entry-id'));
                this.editEntry(entryId);
            });
        });
        
        container.querySelectorAll('.delete-entry-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const entryId = parseInt(btn.getAttribute('data-entry-id'));
                this.deleteEntry(entryId);
            });
        });
    }
    
    viewEntry(entryId) {
        const entry = this.entries.find(e => e.id === entryId);
        if (entry) {
            this.editingEntry = entry;
            this.openEntryModal(entry);
        }
    }
    
    editEntry(entryId) {
        const entry = this.entries.find(e => e.id === entryId);
        if (entry) {
            this.editingEntry = entry;
            this.openEntryModal(entry);
        }
    }
    
    deleteEntry(entryId) {
        const entry = this.entries.find(e => e.id === entryId);
        if (!entry) return;
        
        this.showConfirmation(
            'Delete Entry',
            `Are you sure you want to delete "${entry.title}"?`,
            () => {
                this.entries = this.entries.filter(e => e.id !== entryId);
                this.saveData();
                this.renderJournalEntries();
                this.renderTodaySchedule(); // Update today's schedule if needed
                this.updateStats();
                this.showNotification('Entry deleted');
            }
        );
    }
    
    // Goals Management
    renderGoals() {
        const container = document.getElementById('goalsList');
        if (!container) return;
        
        if (this.goals.length === 0) {
            container.innerHTML = this.getEmptyStateHTML('flag', 'No goals set', 'Set your first goal to start tracking progress');
            return;
        }
        
        container.innerHTML = this.goals.map(goal => `
            <div class="goal-item" data-id="${goal.id}">
                <div class="goal-content">
                    <h4 class="title-medium">${goal.title}</h4>
                    <p class="body-small">${goal.description}</p>
                </div>
                <div class="goal-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min((goal.current / goal.target) * 100, 100)}%"></div>
                    </div>
                    <span class="progress-text label-medium">${Math.round((goal.current / goal.target) * 100)}%</span>
                </div>
                <div class="goal-actions">
                    <button class="icon-button increment-goal-btn" data-goal-id="${goal.id}">
                        <span class="material-icons-round">add</span>
                    </button>
                    <button class="icon-button delete-goal-btn" data-goal-id="${goal.id}">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add action listeners
        container.querySelectorAll('.increment-goal-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const goalId = parseInt(btn.getAttribute('data-goal-id'));
                this.incrementGoal(goalId);
            });
        });
        
        container.querySelectorAll('.delete-goal-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const goalId = parseInt(btn.getAttribute('data-goal-id'));
                this.deleteGoal(goalId);
            });
        });
    }
    
    incrementGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (goal && goal.current < goal.target) {
            goal.current++;
            this.saveData();
            this.renderGoals();
            this.showNotification('Goal progress updated! 🎯');
            
            if (goal.current === goal.target) {
                this.showNotification(`Congratulations! Goal "${goal.title}" completed! 🎉`);
            }
        }
    }
    
    deleteGoal(goalId) {
        const goal = this.goals.find(g => g.id === goalId);
        if (!goal) return;
        
        this.showConfirmation(
            'Delete Goal',
            `Are you sure you want to delete "${goal.title}"?`,
            () => {
                this.goals = this.goals.filter(g => g.id !== goalId);
                this.saveData();
                this.renderGoals();
                this.showNotification('Goal deleted');
            }
        );
    }
    
    // Tasks Management
    renderTasks(searchQuery = '') {
        const container = document.getElementById('tasksList');
        if (!container) return;
        
        let filteredTasks = this.tasks;
        
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            filteredTasks = filteredTasks.filter(task =>
                task.text.toLowerCase().includes(lowerQuery)
            );
        }
        
        if (filteredTasks.length === 0) {
            const message = searchQuery ? 'No tasks found' : 'No tasks yet';
            const subtitle = searchQuery ? 'Try adjusting your search' : 'Add your first task to get organized';
            container.innerHTML = this.getEmptyStateHTML('task_alt', message, subtitle);
            return;
        }
        
        // Sort by priority and completion status
        filteredTasks.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed - b.completed;
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
        
        container.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <button class="task-checkbox ${task.completed ? 'checked' : ''}" data-task-id="${task.id}">
                    <span class="material-icons-round">check</span>
                </button>
                <span class="task-text">${task.text}</span>
                <span class="task-priority ${task.priority}">${task.priority}</span>
                <div class="task-actions">
                    <button class="icon-button delete-task-btn" data-task-id="${task.id}">
                        <span class="material-icons-round">delete</span>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add task toggle listeners
        container.querySelectorAll('.task-checkbox').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = parseInt(btn.getAttribute('data-task-id'));
                this.toggleTask(taskId);
            });
        });
        
        // Add delete listeners
        container.querySelectorAll('.delete-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const taskId = parseInt(btn.getAttribute('data-task-id'));
                this.deleteTask(taskId);
            });
        });
    }
    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveData();
            this.renderTasks();
            
            if (task.completed) {
                this.showNotification('Task completed! ✅');
            }
        }
    }
    
    deleteTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        this.showConfirmation(
            'Delete Task',
            `Are you sure you want to delete this task?`,
            () => {
                this.tasks = this.tasks.filter(t => t.id !== taskId);
                this.saveData();
                this.renderTasks();
                this.showNotification('Task deleted');
            }
        );
    }
    
    // Calendar Management
    generateCalendar() {
        const container = document.getElementById('calendarGrid');
        const monthDisplay = document.getElementById('currentMonth');
        
        if (!container) return;
        
        // Clear existing days (keep headers)
        const existingDays = container.querySelectorAll('.calendar-day');
        existingDays.forEach(day => day.remove());
        
        // Update month display
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        
        if (monthDisplay) {
            monthDisplay.textContent = `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        }
        
        const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        const startingDayOfWeek = firstDay.getDay();
        const numberOfDays = lastDay.getDate();
        
        // Add days from previous month
        const prevMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 0);
        for (let i = startingDayOfWeek - 1; i >= 0; i--) {
            const day = prevMonth.getDate() - i;
            const dayElement = this.createCalendarDay(day, 'other-month');
            container.appendChild(dayElement);
        }
        
        // Add days of current month
        const today = new Date();
        for (let day = 1; day <= numberOfDays; day++) {
            const dayElement = this.createCalendarDay(day);
            
            // Check if it's today
            if (
                this.currentDate.getFullYear() === today.getFullYear() &&
                this.currentDate.getMonth() === today.getMonth() &&
                day === today.getDate()
            ) {
                dayElement.classList.add('today');
            }
            
            // Check for entries on this date
            const dateStr = `${this.currentDate.getFullYear()}-${(this.currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
            const hasEntry = this.entries.some(entry => entry.date === dateStr);
            if (hasEntry) {
                dayElement.classList.add('has-entry');
            }
            
            container.appendChild(dayElement);
        }
        
        // Add days from next month
        const totalCells = container.children.length - 7; // Subtract headers
        const remainingCells = 42 - totalCells; // 6 rows * 7 days
        for (let day = 1; day <= remainingCells; day++) {
            const dayElement = this.createCalendarDay(day, 'other-month');
            container.appendChild(dayElement);
        }
    }
    
    createCalendarDay(day, className = '') {
        const dayElement = document.createElement('div');
        dayElement.className = `calendar-day ${className}`;
        dayElement.textContent = day;
        
        if (!className.includes('other-month')) {
            dayElement.addEventListener('click', () => {
                this.selectCalendarDay(dayElement, day);
            });
        }
        
        return dayElement;
    }
    
    selectCalendarDay(dayElement, day) {
        // Remove previous selection
        document.querySelectorAll('.calendar-day.selected').forEach(el => {
            el.classList.remove('selected');
        });
        
        // Add selection to clicked day
        dayElement.classList.add('selected');
        this.addRippleEffect(dayElement);
        
        // Show entries for selected date
        const dateStr = `${this.currentDate.getFullYear()}-${(this.currentDate.getMonth() + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        this.selectedDate = dateStr;
        this.showDateEntries(dateStr);
    }
    
    showDateEntries(dateStr) {
        const entriesForDate = this.entries.filter(entry => entry.date === dateStr);
        const container = document.getElementById('selectedDateInfo');
        const dateTitle = document.getElementById('selectedDateTitle');
        const dateEntries = document.getElementById('dateEntries');
        
        if (container && dateTitle && dateEntries) {
            dateTitle.textContent = this.formatDate(dateStr);
            
            if (entriesForDate.length === 0) {
                dateEntries.innerHTML = '<p class="body-medium" style="opacity: 0.7;">No entries for this date</p>';
            } else {
                dateEntries.innerHTML = entriesForDate.map(entry => `
                    <div class="date-entry">
                        <h4 class="title-medium">${entry.title}</h4>
                        <p class="body-small">${entry.preview}</p>
                        <span class="mood-indicator">${this.getMoodEmoji(entry.mood)}</span>
                    </div>
                `).join('');
            }
            
            container.classList.remove('hidden');
        }
    }
    
    // Modal Management
    openEntryModal(entry = null, forToday = false) {
        console.log('Opening entry modal...', { entry, forToday });
        
        const modal = document.getElementById('entryModal');
        const title = document.getElementById('entryTitle');
        const content = document.getElementById('entryContent');
        const entryDate = document.getElementById('entryDate');
        const modalTitle = document.getElementById('entryModalTitle');
        
        if (modal) {
            // Reset form
            this.selectedMood = entry?.mood || 'calm';
            
            if (entry) {
                modalTitle.textContent = 'Edit Journal Entry';
                title.value = entry.title;
                content.value = entry.content;
                entryDate.value = entry.date;
                
                // Select mood
                document.querySelectorAll('.mood-btn').forEach(btn => {
                    btn.classList.remove('selected');
                    if (btn.getAttribute('data-mood') === entry.mood) {
                        btn.classList.add('selected');
                    }
                });
            } else {
                modalTitle.textContent = 'New Journal Entry';
                title.value = '';
                content.value = '';
                
                // Set date - today if forToday is true or selectedDate exists
                const targetDate = forToday ? new Date().toISOString().split('T')[0] : 
                                 (this.selectedDate || new Date().toISOString().split('T')[0]);
                entryDate.value = targetDate;
                
                // Select default mood
                document.querySelectorAll('.mood-btn').forEach(btn => {
                    btn.classList.remove('selected');
                    if (btn.getAttribute('data-mood') === 'calm') {
                        btn.classList.add('selected');
                    }
                });
            }
            
            this.updateWordCount();
            modal.classList.remove('hidden');
            
            setTimeout(() => {
                title.focus();
            }, 300);
        }
    }
    
    closeEntryModal() {
        const modal = document.getElementById('entryModal');
        if (modal) {
            modal.classList.add('hidden');
            this.editingEntry = null;
        }
    }
    
    updateWordCount() {
        const content = document.getElementById('entryContent');
        const wordCount = document.getElementById('wordCount');
        
        if (content && wordCount) {
            const text = content.value.trim();
            const words = text === '' ? 0 : text.split(/\s+/).length;
            wordCount.textContent = `${words} words`;
        }
    }
    
    saveEntry() {
        const title = document.getElementById('entryTitle').value.trim();
        const content = document.getElementById('entryContent').value.trim();
        const entryDate = document.getElementById('entryDate').value;
        
        if (!title) {
            this.showNotification('Please enter a title', 'error');
            return;
        }
        
        const wordCount = content === '' ? 0 : content.split(/\s+/).length;
        const preview = content.substring(0, 150) + (content.length > 150 ? '...' : '');
        
        if (this.editingEntry) {
            // Update existing entry
            this.editingEntry.title = title;
            this.editingEntry.content = content;
            this.editingEntry.preview = preview;
            this.editingEntry.date = entryDate;
            this.editingEntry.mood = this.selectedMood;
            this.editingEntry.wordCount = wordCount;
            this.editingEntry.modified = new Date().toISOString();
            
            this.showNotification('Entry updated successfully! ✏️');
        } else {
            // Create new entry
            const newEntry = {
                id: Date.now(),
                title,
                content,
                preview,
                date: entryDate,
                mood: this.selectedMood,
                wordCount,
                created: new Date().toISOString(),
                modified: new Date().toISOString()
            };
            
            this.entries.unshift(newEntry);
            this.showNotification('Entry saved successfully! 📝');
        }
        
        this.saveData();
        this.closeEntryModal();
        this.renderJournalEntries();
        this.renderTodaySchedule(); // Update today's schedule
        this.updateStats();
        this.generateCalendar(); // Update calendar to show entry indicators
    }
    
    openTaskModal() {
        console.log('Opening task modal...');
        const modal = document.getElementById('taskModal');
        if (modal) {
            // Reset form
            document.getElementById('taskText').value = '';
            document.getElementById('taskPriority').value = 'medium';
            document.getElementById('taskDueDate').value = '';
            
            modal.classList.remove('hidden');
            
            setTimeout(() => {
                document.getElementById('taskText').focus();
            }, 300);
        }
    }
    
    closeTaskModal() {
        const modal = document.getElementById('taskModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    
    saveTask() {
        const text = document.getElementById('taskText').value.trim();
        const priority = document.getElementById('taskPriority').value;
        const dueDate = document.getElementById('taskDueDate').value;
        
        if (!text) {
            this.showNotification('Please enter a task description', 'error');
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text,
            priority,
            dueDate: dueDate || null,
            completed: false,
            created: new Date().toISOString()
        };
        
        this.tasks.unshift(newTask);
        this.saveData();
        this.closeTaskModal();
        this.renderTasks();
        this.showNotification('Task added successfully! ✅');
    }
    
    openHabitModal() {
        console.log('Opening habit modal...');
        const modal = document.getElementById('habitModal');
        if (modal) {
            // Reset form
            document.getElementById('habitName').value = '';
            this.selectedIcon = 'water_drop';
            
            // Select default icon
            document.querySelectorAll('.icon-option').forEach(option => {
                option.classList.remove('selected');
                if (option.getAttribute('data-icon') === 'water_drop') {
                    option.classList.add('selected');
                }
            });
            
            modal.classList.remove('hidden');
            
            setTimeout(() => {
                document.getElementById('habitName').focus();
            }, 300);
        }
    }
    
    closeHabitModal() {
        const modal = document.getElementById('habitModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    
    saveHabit() {
        const name = document.getElementById('habitName').value.trim();
        
        if (!name) {
            this.showNotification('Please enter a habit name', 'error');
            return;
        }
        
        const iconEmojis = {
            water_drop: '💧',
            fitness_center: '💪',
            menu_book: '📚',
            bedtime: '😴',
            restaurant: '🍎',
            directions_run: '🏃',
            self_improvement: '🧘',
            music_note: '🎵'
        };
        
        const newHabit = {
            id: Date.now(),
            name,
            icon: iconEmojis[this.selectedIcon] || '💧',
            completed: false,
            streak: 0,
            completedDates: [],
            created: new Date().toISOString()
        };
        
        this.habits.push(newHabit);
        this.saveData();
        this.closeHabitModal();
        this.renderHabits();
        this.showNotification('Habit added successfully! 🌟');
    }
    
    openGoalModal() {
        const modal = document.getElementById('goalModal');
        if (modal) {
            // Reset form
            document.getElementById('goalTitle').value = '';
            document.getElementById('goalDescription').value = '';
            document.getElementById('goalTarget').value = '';
            document.getElementById('goalDeadline').value = '';
            document.getElementById('goalCategory').value = 'personal';
            
            modal.classList.remove('hidden');
            
            setTimeout(() => {
                document.getElementById('goalTitle').focus();
            }, 300);
        }
    }
    
    closeGoalModal() {
        const modal = document.getElementById('goalModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }
    
    saveGoal() {
        const title = document.getElementById('goalTitle').value.trim();
        const description = document.getElementById('goalDescription').value.trim();
        const target = parseInt(document.getElementById('goalTarget').value);
        const deadline = document.getElementById('goalDeadline').value;
        const category = document.getElementById('goalCategory').value;
        
        if (!title) {
            this.showNotification('Please enter a goal title', 'error');
            return;
        }
        
        if (!target || target <= 0) {
            this.showNotification('Please enter a valid target value', 'error');
            return;
        }
        
        const newGoal = {
            id: Date.now(),
            title,
            description,
            target,
            current: 0,
            deadline: deadline || null,
            category,
            created: new Date().toISOString()
        };
        
        this.goals.push(newGoal);
        this.saveData();
        this.closeGoalModal();
        this.renderGoals();
        this.showNotification('Goal added successfully! 🎯');
    }
    
    showConfirmation(title, message, callback) {
        const modal = document.getElementById('confirmModal');
        const titleEl = document.getElementById('confirmTitle');
        const messageEl = document.getElementById('confirmMessage');
        
        if (modal && titleEl && messageEl) {
            titleEl.textContent = title;
            messageEl.textContent = message;
            this.confirmCallback = callback;
            modal.classList.remove('hidden');
        }
    }
    
    closeConfirmModal() {
        const modal = document.getElementById('confirmModal');
        if (modal) {
            modal.classList.add('hidden');
            this.confirmCallback = null;
        }
    }
    
    closeAllModals() {
        const modals = ['entryModal', 'taskModal', 'habitModal', 'goalModal', 'confirmModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal && !modal.classList.contains('hidden')) {
                modal.classList.add('hidden');
            }
        });
        this.editingEntry = null;
        this.confirmCallback = null;
    }
    
    // Charts and Analytics
    initializeCharts() {
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js not loaded');
            return;
        }
        
        this.createMoodChart();
        this.createWritingChart();
        this.createHabitChart();
    }
    
    createMoodChart() {
        const ctx = document.getElementById('moodChart');
        if (!ctx) return;
        
        const last7Days = this.getLast7Days();
        const moodData = this.getMoodDataForDays(last7Days);
        
        if (this.charts.mood) {
            this.charts.mood.destroy();
        }
        
        this.charts.mood = new Chart(ctx, {
            type: 'line',
            data: {
                labels: last7Days.map(date => date.toLocaleDateString('en-US', { weekday: 'short' })),
                datasets: [{
                    label: 'Mood Score',
                    data: moodData,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#1FB8CD',
                    pointBorderColor: '#FFFFFF',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 0,
                        max: 10,
                        grid: { color: 'rgba(121, 116, 126, 0.2)' },
                        ticks: { color: '#49454F' }
                    },
                    x: {
                        grid: { color: 'rgba(121, 116, 126, 0.2)' },
                        ticks: { color: '#49454F' }
                    }
                }
            }
        });
    }
    
    createWritingChart() {
        const ctx = document.getElementById('writingChart');
        if (!ctx) return;
        
        const last4Weeks = this.getLast4Weeks();
        const writingData = this.getWritingDataForWeeks(last4Weeks);
        
        if (this.charts.writing) {
            this.charts.writing.destroy();
        }
        
        this.charts.writing = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Entries Written',
                    data: writingData,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5'],
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(121, 116, 126, 0.2)' },
                        ticks: { color: '#49454F' }
                    },
                    x: {
                        grid: { display: false },
                        ticks: { color: '#49454F' }
                    }
                }
            }
        });
    }
    
    createHabitChart() {
        const ctx = document.getElementById('habitChart');
        if (!ctx) return;
        
        const habitNames = this.habits.map(h => h.name);
        const completionRates = this.habits.map(h => {
            const totalDays = 30; // Last 30 days
            return Math.round((h.completedDates.length / totalDays) * 100);
        });
        
        if (this.charts.habit) {
            this.charts.habit.destroy();
        }
        
        this.charts.habit = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: habitNames,
                datasets: [{
                    data: completionRates,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#49454F' }
                    }
                }
            }
        });
    }
    
    updateCharts() {
        this.createMoodChart();
        this.createWritingChart();
        this.createHabitChart();
    }
    
    getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push(date);
        }
        return days;
    }
    
    getLast4Weeks() {
        const weeks = [];
        for (let i = 3; i >= 0; i--) {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - (i * 7 + 6));
            const endDate = new Date();
            endDate.setDate(endDate.getDate() - (i * 7));
            weeks.push({ start: startDate, end: endDate });
        }
        return weeks;
    }
    
    getMoodDataForDays(days) {
        const moodValues = { happy: 10, excited: 9, calm: 8, sad: 4, angry: 2 };
        
        return days.map(day => {
            const dayStr = day.toISOString().split('T')[0];
            const dayEntries = this.entries.filter(entry => entry.date === dayStr);
            
            if (dayEntries.length === 0) return 6; // Default neutral mood
            
            const totalMood = dayEntries.reduce((sum, entry) => {
                return sum + (moodValues[entry.mood] || 6);
            }, 0);
            
            return Math.round(totalMood / dayEntries.length);
        });
    }
    
    getWritingDataForWeeks(weeks) {
        return weeks.map(week => {
            return this.entries.filter(entry => {
                const entryDate = new Date(entry.date);
                return entryDate >= week.start && entryDate <= week.end;
            }).length;
        });
    }
    
    // Profile Management
    updateProfileStats() {
        const totalEntries = document.getElementById('totalEntries');
        const totalWords = document.getElementById('totalWords');
        const longestStreak = document.getElementById('longestStreak');
        
        if (totalEntries) {
            totalEntries.textContent = this.entries.length;
        }
        
        if (totalWords) {
            const total = this.entries.reduce((sum, entry) => sum + entry.wordCount, 0);
            totalWords.textContent = total.toLocaleString();
        }
        
        if (longestStreak) {
            const maxStreak = Math.max(...this.habits.map(h => h.streak), 0);
            longestStreak.textContent = maxStreak;
        }
    }
    
    exportData() {
        const data = {
            entries: this.entries,
            habits: this.habits,
            tasks: this.tasks,
            goals: this.goals,
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `planner-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully! 📊');
    }
    
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                this.showConfirmation(
                    'Import Data',
                    'This will replace all your current data. Are you sure?',
                    () => {
                        this.entries = data.entries || [];
                        this.habits = data.habits || [];
                        this.tasks = data.tasks || [];
                        this.goals = data.goals || [];
                        
                        this.saveData();
                        this.renderAllViews();
                        this.showNotification('Data imported successfully! 📥');
                    }
                );
            } catch (error) {
                console.error('Import error:', error);
                this.showNotification('Error importing data. Please check the file format.', 'error');
            }
        };
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
    }
    
    clearAllData() {
        this.showConfirmation(
            'Clear All Data',
            'This will permanently delete ALL your data. This cannot be undone. Are you absolutely sure?',
            () => {
                localStorage.clear();
                this.resetToDefaults();
                this.renderAllViews();
                this.showNotification('All data has been cleared', 'warning');
            }
        );
    }
    
    // Utility Functions
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }
    
    formatTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }
    
    getMoodEmoji(mood) {
        const moodEmojis = {
            happy: '😊',
            calm: '😌',
            excited: '🤩',
            sad: '😢',
            angry: '😠'
        };
        return moodEmojis[mood] || '😊';
    }
    
    getEmptyStateHTML(icon, title, subtitle) {
        return `
            <div class="empty-state">
                <span class="material-icons-round">${icon}</span>
                <h3 class="title-medium">${title}</h3>
                <p class="body-medium">${subtitle}</p>
            </div>
        `;
    }
    
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        if (type === 'error') {
            notification.style.backgroundColor = 'rgba(244, 67, 54, 0.9)';
            notification.style.color = 'white';
        } else if (type === 'warning') {
            notification.style.backgroundColor = 'rgba(255, 152, 0, 0.9)';
            notification.style.color = 'white';
        }
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(-50%) translateY(0)';
        }, 100);
        
        // Animate out and remove
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(-50%) translateY(-20px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, 3000);
    }
    
    addRippleEffect(element) {
        const ripple = document.createElement('span');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = rect.width / 2;
        const y = rect.height / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (x - size / 2) + 'px';
        ripple.style.top = (y - size / 2) + 'px';
        ripple.classList.add('ripple');
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => {
            if (ripple.parentNode) {
                ripple.remove();
            }
        }, 600);
    }
    
    animateViewTransition(view) {
        const cards = view.querySelectorAll('.section-card, .stat-card, .journal-entry-card, .calendar-container, .goals-list, .tasks-list');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.3s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }
}

// Initialize the app
console.log('Script loaded, initializing app...');

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function initializeApp() {
    try {
        console.log('Initializing PlannerApp...');
        const app = new PlannerApp();
        app.init();
        
        // Make app globally accessible for debugging and onclick handlers
        window.app = app;
        console.log('App successfully initialized and attached to window');
    } catch (error) {
        console.error('Failed to initialize app:', error);
    }
}