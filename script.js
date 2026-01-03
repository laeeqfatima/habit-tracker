// Habit Tracker Class
class HabitTracker {
    constructor() {
        this.habits = this.loadHabits();
        this.colors = ['#667eea', '#48bb78', '#f56565', '#ed8936', '#ecc94b', '#38b2ac', '#9f7aea'];
        this.init();
    }

    init() {
        this.renderHabits();
        this.updateStats();
        document.getElementById('addHabitForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addHabit();
        });
    }

    loadHabits() {
        const stored = localStorage.getItem('habits');
        return stored ? JSON.parse(stored) : [];
    }

    saveHabits() {
        localStorage.setItem('habits', JSON.stringify(this.habits));
    }

    getTodayString() {
        return new Date().toISOString().split('T')[0];
    }

    addHabit() {
        const input = document.getElementById('habitInput');
        const name = input.value.trim();
        
        if (name) {
            const habit = {
                id: Date.now(),
                name: name,
                color: this.colors[Math.floor(Math.random() * this.colors.length)],
                completedDates: [],
                createdAt: new Date().toISOString()
            };
            
            this.habits.push(habit);
            this.saveHabits();
            this.renderHabits();
            this.updateStats();
            input.value = '';
        }
    }

    deleteHabit(id) {
        if (confirm('Are you sure you want to delete this habit?')) {
            this.habits = this.habits.filter(h => h.id !== id);
            this.saveHabits();
            this.renderHabits();
            this.updateStats();
        }
    }

    toggleHabit(id) {
        const today = this.getTodayString();
        const habit = this.habits.find(h => h.id === id);
        
        if (habit) {
            const index = habit.completedDates.indexOf(today);
            if (index > -1) {
                habit.completedDates.splice(index, 1);
            } else {
                habit.completedDates.push(today);
            }
            this.saveHabits();
            this.renderHabits();
            this.updateStats();
        }
    }

    calculateStreak(completedDates) {
        if (completedDates.length === 0) return 0;
        
        const sorted = [...completedDates].sort().reverse();
        let streak = 0;
        let currentDate = new Date();
        
        for (let date of sorted) {
            const dateStr = currentDate.toISOString().split('T')[0];
            if (date === dateStr) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }
        
        return streak;
    }

    getCompletionRate(habit) {
        if (habit.completedDates.length === 0) return 0;
        const daysSinceCreation = Math.ceil(
            (new Date() - new Date(habit.createdAt)) / (1000 * 60 * 60 * 24)
        ) + 1;
        return Math.round((habit.completedDates.length / daysSinceCreation) * 100);
    }

    getLast7Days() {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            days.push({
                date: date.toISOString().split('T')[0],
                day: date.toLocaleDateString('en-US', { weekday: 'short' })
            });
        }
        return days;
    }

    renderHabits() {
        const container = document.getElementById('habitsList');
        
        if (this.habits.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No habits yet</h3>
                    <p>Create your first habit to start tracking!</p>
                </div>
            `;
            return;
        }

        const today = this.getTodayString();
        const last7Days = this.getLast7Days();

        container.innerHTML = this.habits.map(habit => {
            const streak = this.calculateStreak(habit.completedDates);
            const rate = this.getCompletionRate(habit);
            const isCompletedToday = habit.completedDates.includes(today);

            const weekHTML = last7Days.map(day => {
                const completed = habit.completedDates.includes(day.date);
                return `
                    <div class="day-box">
                        <div class="day-label">${day.day}</div>
                        <div class="day-indicator ${completed ? 'completed' : 'incomplete'}"></div>
                    </div>
                `;
            }).join('');

            return `
                <div class="habit-card">
                    <div class="habit-header">
                        <div class="habit-title">
                            <div class="habit-color" style="background: ${habit.color}"></div>
                            ${habit.name}
                        </div>
                        <button class="btn btn-danger" onclick="tracker.deleteHabit(${habit.id})">
                            🗑️ Delete
                        </button>
                    </div>
                    
                    <div class="habit-stats">
                        <span>Streak: <strong>${streak} days 🔥</strong></span>
                        <span>Rate: <strong>${rate}%</strong></span>
                        <span>Total: <strong>${habit.completedDates.length}</strong></span>
                    </div>

                    <div class="week-grid">
                        ${weekHTML}
                    </div>

                    <button 
                        class="check-btn ${isCompletedToday ? 'completed' : 'incomplete'}"
                        onclick="tracker.toggleHabit(${habit.id})"
                    >
                        ${isCompletedToday ? '✓ Completed Today!' : 'Mark as Complete'}
                    </button>
                </div>
            `;
        }).join('');
    }

    updateStats() {
        const today = this.getTodayString();
        const totalHabits = this.habits.length;
        const completedToday = this.habits.filter(h => h.completedDates.includes(today)).length;
        const totalCompletions = this.habits.reduce((sum, h) => sum + h.completedDates.length, 0);

        document.getElementById('totalHabits').textContent = totalHabits;
        document.getElementById('completedToday').textContent = `${completedToday}/${totalHabits}`;
        document.getElementById('totalCompletions').textContent = totalCompletions;
    }
}

// Initialize the tracker when page loads
const tracker = new HabitTracker();
