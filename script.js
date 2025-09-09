// ===== APP STATE MANAGEMENT =====
class TVChatApp {
  constructor() {
    this.currentScreen = 'channelSelection';
    this.currentChannel = null;
    this.user = null;
    this.theme = 'dark'; // Default to dark theme
    this.messages = {};
    this.lastMessageTime = 0;
    this.messageRateLimit = 1000; // 1 second between messages
    
    // Onboarding state
    this.onboarding = {
      completed: false,
      skipped: false,
      step: 1
    };
    
    // Auto-scroll demo state
    this.autoScrollDemo = {
      isRunning: false,
      currentCycle: 0,
      maxCycles: 2,
      timeoutId: null
    };
    
    // German TV Channels Data (Updated List)
    this.channels = [
      {
        id: 'zdf',
        name: 'ZDF',
        program: 'heute journal',
        startTime: '19:00',
        endTime: '19:30',
        progress: 65,
        viewers: '1.8k'
      },
      {
        id: 'ard',
        name: 'ARD',
        program: 'Tagesschau',
        startTime: '20:00',
        endTime: '20:15',
        progress: 40,
        viewers: '2.3k'
      },
      {
        id: 'rtl',
        name: 'RTL',
        program: 'RTL Aktuell',
        startTime: '18:45',
        endTime: '19:05',
        progress: 80,
        viewers: '1.1k'
      },
      {
        id: 'rtl2',
        name: 'RTL2',
        program: 'Berlin - Tag & Nacht',
        startTime: '19:05',
        endTime: '20:15',
        progress: 35,
        viewers: '680'
      },
      {
        id: 'sat1',
        name: 'Sat.1',
        program: 'Galileo',
        startTime: '19:05',
        endTime: '20:15',
        progress: 25,
        viewers: '950'
      },
      {
        id: 'vox',
        name: 'VOX',
        program: 'Das perfekte Dinner',
        startTime: '19:00',
        endTime: '20:00',
        progress: 45,
        viewers: '720'
      },
      {
        id: 'kabel1',
        name: 'Kabel Eins',
        program: 'Abenteuer Leben',
        startTime: '18:00',
        endTime: '19:00',
        progress: 75,
        viewers: '540'
      },
      {
        id: 'prosieben',
        name: 'ProSieben',
        program: 'Joko & Klaas gegen ProSieben',
        startTime: '20:15',
        endTime: '23:30',
        progress: 12,
        viewers: '1.4k'
      }
    ];
    
    // Available colors for guest users
    this.guestColors = [
      '#6366f1', '#ef4444', '#10b981', 
      '#f59e0b', '#8b5cf6', '#06b6d4'
    ];
    
    // Navigation and favorites
    this.lastVisitedChannel = null;
    this.favorites = new Set(); // Track favorite channels
    this.currentFilter = 'beliebteste'; // Default filter
    this.beliebtesteSortOrder = null; // Cached sort order for "Beliebteste"
    this.lastLoadedChannelId = null; // Track last loaded channel for message persistence
    
    this.init();
  }
  
  init() {
    this.setupEventListeners();
    this.loadTheme();
    this.loadFavorites();
    this.loadOnboarding();
    this.checkOnboarding();
    this.renderChannels();
    this.simulateMessages();
    this.updateProgress();
  }
  
  // ===== EVENT LISTENERS =====
  setupEventListeners() {
    // Theme toggle removed - no header button anymore
    
    // Theme select dropdown
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
      themeSelect.addEventListener('change', (e) => {
        this.setTheme(e.target.value);
      });
    }
    
    // Channel filter dropdown
    const channelFilter = document.getElementById('channelFilter');
    if (channelFilter) {
      channelFilter.addEventListener('change', (e) => {
        this.currentFilter = e.target.value;
        console.log('Filter changed to:', this.currentFilter); // Debug log
        this.renderChannels();
      });
    }
    
    // Bottom navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const screen = e.currentTarget.dataset.screen;
        // Handle chat navigation specially
        if (screen === 'chatRoom') {
          if (this.lastVisitedChannel) {
            // Go to last visited channel
            this.joinChannel(this.lastVisitedChannel);
          } else {
            // If no last channel, go to channel selection
            this.switchScreen('channelSelection');
          }
        } else {
          this.switchScreen(screen);
        }
      });
    });
    
    // Back button in chat
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.switchScreen('channelSelection');
      });
    }
    
    // Chat input
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    
    if (messageInput) {
      messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
    }
    
    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        this.sendMessage();
      });
    }
    
    // Guest modal
    const saveGuestBtn = document.getElementById('saveGuestProfile');
    if (saveGuestBtn) {
      saveGuestBtn.addEventListener('click', () => {
        this.saveGuestProfile();
      });
    }
    
    // No favorites modal
    const closeNoFavoritesBtn = document.getElementById('closeNoFavoritesModal');
    if (closeNoFavoritesBtn) {
      closeNoFavoritesBtn.addEventListener('click', () => {
        this.closeNoFavoritesModal();
      });
    }
    
    // Tutorial functionality
    const tutorialBtn = document.getElementById('favoriteTutorialBtn');
    if (tutorialBtn) {
      tutorialBtn.addEventListener('click', () => {
        this.startFavoriteTutorial();
      });
    }
    
    const closeTutorialBtn = document.getElementById('closeTutorial');
    if (closeTutorialBtn) {
      closeTutorialBtn.addEventListener('click', () => {
        this.closeTutorial();
      });
    }
    
    // Onboarding reset button
    const onboardingResetBtn = document.getElementById('onboardingResetBtn');
    if (onboardingResetBtn) {
      onboardingResetBtn.addEventListener('click', () => {
        this.resetOnboarding();
        this.showOnboardingStep(1);
      });
    }
    
    // Onboarding event listeners
    const onboardingStep1Next = document.getElementById('onboardingStep1Next');
    if (onboardingStep1Next) {
      onboardingStep1Next.addEventListener('click', () => {
        this.onboardingNextStep();
      });
    }
    
    const onboardingStep1Skip = document.getElementById('onboardingStep1Skip');
    if (onboardingStep1Skip) {
      onboardingStep1Skip.addEventListener('click', () => {
        this.onboardingSkip();
      });
    }
    
    // Onboarding Step 2 event listeners
    const onboardingStep2Next = document.getElementById('onboardingStep2Next');
    if (onboardingStep2Next) {
      onboardingStep2Next.addEventListener('click', () => {
        this.onboardingNextStep();
      });
    }
    
    const onboardingStep2Skip = document.getElementById('onboardingStep2Skip');
    if (onboardingStep2Skip) {
      onboardingStep2Skip.addEventListener('click', () => {
        this.onboardingSkip();
      });
    }
    
    // Onboarding Step 3 event listeners
    const onboardingStep3Next = document.getElementById('onboardingStep3Next');
    if (onboardingStep3Next) {
      onboardingStep3Next.addEventListener('click', () => {
        this.onboardingNextStep();
      });
    }
    
    const onboardingStep3Skip = document.getElementById('onboardingStep3Skip');
    if (onboardingStep3Skip) {
      onboardingStep3Skip.addEventListener('click', () => {
        this.onboardingSkip();
      });
    }
    
    // Onboarding Step 4 event listeners
    const onboardingStep4Next = document.getElementById('onboardingStep4Next');
    if (onboardingStep4Next) {
      onboardingStep4Next.addEventListener('click', () => {
        this.onboardingNextStep();
      });
    }
    
    const onboardingStep4Skip = document.getElementById('onboardingStep4Skip');
    if (onboardingStep4Skip) {
      onboardingStep4Skip.addEventListener('click', () => {
        this.onboardingSkip();
      });
    }
    
    // Onboarding Completion event listener
    const onboardingCompletionStart = document.getElementById('onboardingCompletionStart');
    if (onboardingCompletionStart) {
      onboardingCompletionStart.addEventListener('click', () => {
        this.completeOnboarding();
      });
    }
  }
  
  // ===== THEME MANAGEMENT =====
  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    this.applyTheme();
    this.saveTheme();
  }
  
  setTheme(themeName) {
    this.theme = themeName;
    this.applyTheme();
    this.saveTheme();
  }
  
  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
      themeIcon.textContent = this.theme === 'light' ? '🌙' : '☀️';
    }
    
    // Update theme select dropdown
    const themeSelect = document.getElementById('themeSelect');
    if (themeSelect) {
      themeSelect.value = this.theme;
    }
  }
  
  getFilteredChannels() {
    let channels = [...this.channels];
    
    switch (this.currentFilter) {
      case 'beliebteste':
        // Use cached sort order if available, otherwise create new sort order
        if (!this.beliebtesteSortOrder) {
          this.beliebtesteSortOrder = channels.sort((a, b) => {
            const aViewers = parseInt(a.viewers.replace(/[^\d]/g, ''));
            const bViewers = parseInt(b.viewers.replace(/[^\d]/g, ''));
            return bViewers - aViewers;
          }).map(channel => channel.id);
        }
        
        // Return channels in cached order
        return this.beliebtesteSortOrder
          .map(id => channels.find(channel => channel.id === id))
          .filter(Boolean); // Remove any undefined channels
      
      case 'a-z':
        return channels.sort((a, b) => a.name.localeCompare(b.name));
      
      case 'favoriten':
        return channels.filter(channel => this.favorites.has(channel.id));
      
      default:
        return channels;
    }
  }
  
  toggleFavorite(channel) {
    if (this.favorites.has(channel.id)) {
      this.favorites.delete(channel.id);
    } else {
      this.favorites.add(channel.id);
    }
    
    this.saveFavorites();
    this.renderChannels(); // Re-render to update heart icons
  }
  
  loadFavorites() {
    const saved = localStorage.getItem('tv-chat-favorites');
    if (saved) {
      this.favorites = new Set(JSON.parse(saved));
    }
  }
  
  saveFavorites() {
    localStorage.setItem('tv-chat-favorites', JSON.stringify([...this.favorites]));
  }
  
  showNoFavoritesModal() {
    const modal = document.getElementById('noFavoritesModal');
    const overlay = document.getElementById('modalOverlay');
    
    if (modal && overlay) {
      modal.classList.add('active');
      overlay.classList.add('active');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
  }
  
  closeNoFavoritesModal() {
    const modal = document.getElementById('noFavoritesModal');
    const overlay = document.getElementById('modalOverlay');
    
    if (modal && overlay) {
      modal.classList.remove('active');
      overlay.classList.remove('active');
      document.body.style.overflow = ''; // Restore scrolling
    }
  }
  
  startFavoriteTutorial() {
    // Switch to channel selection screen first
    this.switchScreen('channelSelection');
    
    // Wait for screen transition, then start tutorial
    setTimeout(() => {
      this.showTutorialOverlay();
      this.animateTutorial();
    }, 300);
  }
  
  showTutorialOverlay() {
    const overlay = document.getElementById('tutorialOverlay');
    if (overlay) {
      overlay.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  }
  
  closeTutorial() {
    const overlay = document.getElementById('tutorialOverlay');
    const cursor = document.getElementById('tutorialCursor');
    const highlight = document.getElementById('tutorialHighlight');
    
    if (overlay) {
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }
    
    // Stop animations
    if (cursor) cursor.classList.remove('animate');
    if (highlight) highlight.classList.remove('animate');
  }
  
  animateTutorial() {
    // Find the first channel card's favorite button
    const firstChannelCard = document.querySelector('.channel-card');
    const favoriteBtn = firstChannelCard?.querySelector('.favorite-btn');
    
    if (!favoriteBtn) return;
    
    const cursor = document.getElementById('tutorialCursor');
    const highlight = document.getElementById('tutorialHighlight');
    
    // Get button position
    const btnRect = favoriteBtn.getBoundingClientRect();
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;
    
    // Position cursor and highlight
    if (cursor) {
      cursor.style.left = `${btnCenterX - 12}px`; // Center cursor
      cursor.style.top = `${btnCenterY - 30}px`; // Above button
      cursor.classList.add('animate');
    }
    
    if (highlight) {
      highlight.style.left = `${btnCenterX - 30}px`; // Center highlight
      highlight.style.top = `${btnCenterY - 30}px`; // Center on button
      highlight.classList.add('animate');
    }
    
    // Simulate click after 3 seconds
    setTimeout(() => {
      favoriteBtn.click();
      
      // Update tutorial text to show success
      const tutorialText = document.querySelector('.tutorial-text p');
      if (tutorialText) {
        tutorialText.textContent = 'Perfekt! Der Sender wurde zu deinen Favoriten hinzugefügt! ❤️';
      }
      
      // Auto-close tutorial after 2 more seconds
      setTimeout(() => {
        this.closeTutorial();
      }, 2000);
      
    }, 3000);
  }
  
  loadTheme() {
    const savedTheme = localStorage.getItem('tv-chat-theme');
    if (savedTheme) {
      this.theme = savedTheme;
    }
    this.applyTheme();
  }
  
  saveTheme() {
    localStorage.setItem('tv-chat-theme', this.theme);
  }
  
  // ===== ONBOARDING MANAGEMENT =====
  loadOnboarding() {
    const saved = localStorage.getItem('tv-chat-onboarding');
    if (saved) {
      this.onboarding = JSON.parse(saved);
    }
  }
  
  saveOnboarding() {
    localStorage.setItem('tv-chat-onboarding', JSON.stringify(this.onboarding));
  }
  
  checkOnboarding() {
    // TEMPORARY: Always show onboarding for development/testing
    // REMOVE THIS LINE FOR PRODUCTION - PERFORMANCE IMPACT!
    // this.resetOnboarding();
    
    // Show onboarding only if not completed and not skipped
    if (!this.onboarding.completed && !this.onboarding.skipped) {
      this.showOnboardingStep(this.onboarding.step);
    }
  }
  
  showOnboardingStep(step) {
    // First, hide all previous onboarding overlays
    this.hideOnboarding();
    
    // For step 1, hide all screens and show modal
    if (step === 1) {
      document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
      });
      
      const modal = document.getElementById('onboardingStep1');
      if (modal) {
        modal.classList.add('active');
      }
    }
    
    // For step 2, show channel selection screen with overlay
    if (step === 2) {
      // First ensure we're on the channel selection screen
      this.switchScreen('channelSelection');
      
      // Then show the overlay
      const overlay = document.getElementById('onboardingStep2');
      if (overlay) {
        overlay.classList.add('active');
        
        // Start auto-scroll demo after 1 second
        this.startAutoScrollDemo();
      }
    }
    
    // For step 3, show chat screen with overlay
    if (step === 3) {
      // First ensure we're on a chat screen - use first channel as demo
      const demoChannel = this.channels[0]; // Use ZDF as demo channel
      this.joinChannel(demoChannel);
      
      // Then show the chat overlay
      const overlay = document.getElementById('onboardingStep3');
      if (overlay) {
        overlay.classList.add('active');
      }
    }
    
    // For step 4, show placeholder modal
    if (step === 4) {
      // Hide all screens first
      document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
      });
      
      const modal = document.getElementById('onboardingStep4');
      if (modal) {
        modal.classList.add('active');
      }
    }
    
    // Show completion screen after step 4
    if (step === 'completion') {
      // Hide all screens first
      document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
      });
      
      const modal = document.getElementById('onboardingCompletion');
      if (modal) {
        modal.classList.add('active');
        
        // Mark onboarding as completed when showing completion screen
        this.onboarding.completed = true;
        this.saveOnboarding();
      }
    }
  }
  
  hideOnboarding() {
    // Stop auto-scroll demo
    this.stopAutoScrollDemo();
    
    // Hide all onboarding modals and overlays
    document.querySelectorAll('.onboarding-modal, .onboarding-overlay, .onboarding-chat-overlay').forEach(modal => {
      modal.classList.remove('active');
    });
  }
  
  onboardingNextStep() {
    // Stop auto-scroll when user interacts
    this.stopAutoScrollDemo();
    
    if (this.onboarding.step < 4) {
      this.onboarding.step += 1;
      this.saveOnboarding();
      this.showOnboardingStep(this.onboarding.step);
    } else {
      // After step 4, show completion screen
      this.showOnboardingStep('completion');
    }
  }
  
  completeOnboarding() {
    this.onboarding.completed = true;
    this.saveOnboarding();
    this.hideOnboarding();
    this.switchScreen('channelSelection');
  }
  
  onboardingSkip() {
    // Stop auto-scroll when user interacts
    this.stopAutoScrollDemo();
    
    this.onboarding.skipped = true;
    this.saveOnboarding();
    this.hideOnboarding();
    this.switchScreen('channelSelection');
  }
  
  // ===== AUTO-SCROLL DEMO =====
  startAutoScrollDemo() {
    if (this.autoScrollDemo.isRunning) return;
    
    this.autoScrollDemo.isRunning = true;
    this.autoScrollDemo.currentCycle = 0;
    
    // Start demo after 1 second
    this.autoScrollDemo.timeoutId = setTimeout(() => {
      this.runScrollCycle();
    }, 1000);
  }
  
  runScrollCycle() {
    if (!this.autoScrollDemo.isRunning || this.autoScrollDemo.currentCycle >= this.autoScrollDemo.maxCycles) {
      this.stopAutoScrollDemo();
      return;
    }
    
    const channelsGrid = document.getElementById('channelsGrid');
    if (!channelsGrid) return;
    
    // Calculate scroll distance (800-1200px as specified)
    const scrollDistance = 800 + Math.random() * 400; // Random between 800-1200px
    
    // Scroll down smoothly (2.5s)
    channelsGrid.scrollTo({
      top: scrollDistance,
      behavior: 'smooth'
    });
    
    // After scroll down, pause 0.8s, then scroll back up
    this.autoScrollDemo.timeoutId = setTimeout(() => {
      if (!this.autoScrollDemo.isRunning) return;
      
      // Scroll back to top (2.5s)
      channelsGrid.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      
      // After scrolling back up, prepare next cycle
      this.autoScrollDemo.timeoutId = setTimeout(() => {
        this.autoScrollDemo.currentCycle++;
        this.runScrollCycle();
      }, 2500); // Wait for scroll up to complete
      
    }, 2500 + 800); // 2.5s scroll down + 0.8s pause
  }
  
  stopAutoScrollDemo() {
    this.autoScrollDemo.isRunning = false;
    this.autoScrollDemo.currentCycle = 0;
    
    if (this.autoScrollDemo.timeoutId) {
      clearTimeout(this.autoScrollDemo.timeoutId);
      this.autoScrollDemo.timeoutId = null;
    }
    
    // Scroll back to top immediately when stopped
    const channelsGrid = document.getElementById('channelsGrid');
    if (channelsGrid) {
      channelsGrid.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }
  
  // Reset onboarding for testing/settings
  resetOnboarding() {
    this.onboarding = {
      completed: false,
      skipped: false,
      step: 1
    };
    this.saveOnboarding();
  }
  
  // ===== SCREEN MANAGEMENT =====
  switchScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });
    
    // Show target screen
    document.getElementById(screenId).classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-screen="${screenId}"]`).classList.add('active');
    
    // Refresh "Beliebteste" sort order when returning to channel selection
    if (screenId === 'channelSelection') {
      this.refreshBeliebtesteSortOrder();
    }
    
    this.currentScreen = screenId;
  }
  
  refreshBeliebtesteSortOrder() {
    // Clear cached sort order so it gets recalculated with current viewer counts
    this.beliebtesteSortOrder = null;
    
    // Re-render channels if we're in "Beliebteste" mode
    if (this.currentFilter === 'beliebteste') {
      this.renderChannels();
    }
  }
  
  // ===== CHANNEL MANAGEMENT =====
  renderChannels() {
    const grid = document.getElementById('channelsGrid');
    const noFavoritesMsg = document.getElementById('noFavoritesMessage');
    grid.innerHTML = '';
    
    // Get filtered channels
    let filteredChannels = this.getFilteredChannels();
    
    // Show modal if no favorites
    if (this.currentFilter === 'favoriten' && filteredChannels.length === 0) {
      console.log('Showing no favorites modal'); // Debug log
      this.showNoFavoritesModal();
      // Switch back to default filter
      this.currentFilter = 'beliebteste';
      document.getElementById('channelFilter').value = 'beliebteste';
      filteredChannels = this.getFilteredChannels();
    }
    
    // Always hide the inline message since we use modal now
    noFavoritesMsg.style.display = 'none';
    grid.style.display = 'grid';
    
    filteredChannels.forEach(channel => {
      const card = document.createElement('div');
      card.className = 'channel-card';
      card.setAttribute('data-channel', channel.id);
      card.setAttribute('tabindex', '0'); // Make focusable for keyboard/touch
      
      const isFavorited = this.favorites.has(channel.id);
      
      // Get channel abbreviation
      const channelAbbreviations = {
        'rtl': 'RTL',
        'kabel1': 'K1', 
        'prosieben': 'Pro7',
        'sat1': 'Sat1',
        'vox': 'VOX',
        'ard': 'ARD',
        'zdf': 'ZDF',
        'rtl2': 'RTL2'
      };
      
      const abbreviation = channelAbbreviations[channel.id] || channel.name;
      
      card.innerHTML = `
        <div class="channel-top-section">
          <div class="channel-logo-circle" data-channel="${channel.id}">
            ${abbreviation}
          </div>
          <div class="channel-info">
            <div class="channel-name">${channel.name}</div>
            <div class="channel-status">
              <div class="live-indicator">
                <div class="live-dot"></div>
                Live
              </div>
              <span class="status-separator">•</span>
              <div class="viewer-count">
                <span class="viewer-icon">👥</span>
                ${channel.viewers} Leute im Chat
              </div>
            </div>
          </div>
          <button class="favorite-btn ${isFavorited ? 'favorited' : ''}" aria-label="Zu Favoriten hinzufügen">
            ${isFavorited ? '❤️' : '🤍'}
          </button>
        </div>
        
        <div class="program-block">
          <div class="program-header">Läuft jetzt:</div>
          <div class="program-details">
            <span class="program-name">${channel.program}</span>
            <span class="program-separator">•</span>
            <span class="program-time">${channel.startTime} - ${channel.endTime} Uhr</span>
          </div>
          <div class="progress-container">
            <div class="progress-bar" style="--progress: ${channel.progress}%"></div>
          </div>
        </div>
        
        <div class="channel-arrow">→</div>
      `;
      
      card.addEventListener('click', (e) => {
        // Don't trigger if clicking on favorite button
        if (!e.target.closest('.favorite-btn')) {
          // Add button press animation
          card.classList.add('pressed');
          setTimeout(() => card.classList.remove('pressed'), 200);
          
          // Small delay for visual feedback before navigation
          setTimeout(() => {
            this.joinChannel(channel);
          }, 100);
        }
      });
      
      // Handle favorite button separately
      const favoriteBtn = card.querySelector('.favorite-btn');
      favoriteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleFavorite(channel);
      });
      
      grid.appendChild(card);
    });
  }
  
  joinChannel(channel) {
    this.currentChannel = channel;
    this.lastVisitedChannel = channel; // Track last visited channel
    this.updateChatHeader();
    this.loadMessages();
    this.switchScreen('chatRoom');
  }
  
  updateChatHeader() {
    if (!this.currentChannel) return;
    
    // Get channel abbreviation
    const channelAbbreviations = {
      'rtl': 'RTL',
      'kabel1': 'K1', 
      'prosieben': 'Pro7',
      'sat1': 'Sat1',
      'vox': 'VOX',
      'ard': 'ARD',
      'zdf': 'ZDF',
      'rtl2': 'RTL2'
    };
    
    const abbreviation = channelAbbreviations[this.currentChannel.id] || this.currentChannel.name;
    
    // Update chat header elements
    const chatChannelLogo = document.getElementById('chatChannelLogo');
    if (chatChannelLogo) {
      chatChannelLogo.textContent = abbreviation;
      chatChannelLogo.setAttribute('data-channel', this.currentChannel.id);
    }
    
    document.getElementById('currentChannelName').textContent = this.currentChannel.name;
    document.getElementById('currentProgram').textContent = this.currentChannel.program;
    document.getElementById('viewerCount').textContent = this.currentChannel.viewers;
    
    const chatProgramTime = document.getElementById('chatProgramTime');
    if (chatProgramTime) {
      chatProgramTime.textContent = `${this.currentChannel.startTime} - ${this.currentChannel.endTime}`;
    }
    
    const progressBar = document.getElementById('progressBar');
    if (progressBar) {
      progressBar.style.setProperty('--progress', `${this.currentChannel.progress}%`);
    }
  }
  
  // ===== MESSAGE MANAGEMENT =====
  loadMessages() {
    if (!this.currentChannel) return;
    
    const channelId = this.currentChannel.id;
    
    // Only clear messages if this is a new channel or no messages exist yet
    const isNewChannel = !this.lastLoadedChannelId || this.lastLoadedChannelId !== channelId;
    
    if (isNewChannel || !this.messages[channelId]) {
      // Starting fresh - clear everything
      this.messages[channelId] = [];
      this.recentMessages = [];
      
      // Clear the chat container completely to remove any old welcome messages
      const chatContainer = document.getElementById('chatMessages');
      if (chatContainer) {
        chatContainer.innerHTML = '';
      }
      
      this.renderMessages();
      this.showWelcomeMessage();
    } else {
      // Returning to same channel - keep existing messages, just re-render
      this.renderMessages();
    }
    
    // Reset scroll tracking
    this.isUserScrolledUp = false;
    this.hasNewMessages = false;
    
    // Track the current channel as last loaded
    this.lastLoadedChannelId = channelId;
    
    this.setupScrollListener();
  }
  
  setupScrollListener() {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    
    // Remove existing listener to avoid duplicates
    container.removeEventListener('scroll', this.handleScroll);
    
    // Add scroll listener
    this.handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10; // 10px tolerance
      
      this.isUserScrolledUp = !isAtBottom;
      
      if (isAtBottom && this.hasNewMessages) {
        this.hasNewMessages = false;
        this.hideNewMessageNotification();
      }
    };
    
    container.addEventListener('scroll', this.handleScroll);
  }
  
  showWelcomeMessage() {
    if (!this.currentChannel) return;
    
    const container = document.getElementById('chatMessages');
    
    // Create welcome messages as regular chat messages that will scroll away
    const welcomeMessages = [
      `Willkommen beim ${this.currentChannel.name} Chat! Sende eine Nachricht, um dich mit den anderen auszutauschen!`,
      `Gerade läuft: ${this.currentChannel.program}`,
      `${this.currentChannel.viewers} Leute schauen gerade mit dir`
    ];
    
    welcomeMessages.forEach((text, index) => {
      const messageDiv = document.createElement('div');
      messageDiv.className = 'message welcome-message-item';
      messageDiv.style.fontStyle = 'italic';
      messageDiv.style.color = 'var(--muted-foreground)';
      messageDiv.textContent = text;
      container.appendChild(messageDiv);
    });
    
    this.scrollToBottom();
  }
  
  renderMessages() {
    const container = document.getElementById('chatMessages');
    const channelId = this.currentChannel.id;
    const messages = this.messages[channelId] || [];
    
    // Store current scroll position
    const wasAtBottom = !this.isUserScrolledUp;
    
    // Keep welcome messages - they should stay and scroll away naturally
    const welcomeMessages = container.querySelectorAll('.welcome-message-item');
    
    // Only remove regular chat messages, keep welcome messages
    const regularMessages = container.querySelectorAll('.message:not(.welcome-message-item)');
    regularMessages.forEach(msg => msg.remove());
    
    // Add new chat messages after welcome messages
    messages.forEach(message => {
      const messageEl = this.createMessageElement(message);
      container.appendChild(messageEl);
    });
    
    // Handle scrolling behavior
    if (wasAtBottom && !this.isUserScrolledUp) {
      // Auto-scroll only if user was at bottom
      this.scrollToBottom();
    } else if (messages.length > 0 && this.isUserScrolledUp) {
      // User is scrolled up - show new message notification
      this.hasNewMessages = true;
      this.showNewMessageNotification();
    }
  }
  
  createMessageElement(message) {
    const div = document.createElement('div');
    div.className = 'message';
    
    // Ultra simple Twitch-style format: "Username: Message"
    div.innerHTML = `
      <span class="message-author" style="color: ${message.color}">
        ${this.escapeHtml(message.displayName)}:
      </span>
      <span class="message-text">${this.escapeHtml(message.text)}</span>
    `;
    
    return div;
  }
  
  sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    
    if (!text || !this.currentChannel) return;
    
    // Check rate limiting
    const now = Date.now();
    if (now - this.lastMessageTime < this.messageRateLimit) {
      this.showToast('Bitte warte einen Moment vor der nächsten Nachricht');
      return;
    }
    
    // Check if user exists
    if (!this.user) {
      this.showGuestModal();
      return;
    }
    
    const message = {
      id: Date.now(),
      text: text,
      displayName: this.user.displayName,
      color: this.user.color,
      timestamp: now
    };
    
    const channelId = this.currentChannel.id;
    if (!this.messages[channelId]) {
      this.messages[channelId] = [];
    }
    
    this.messages[channelId].push(message);
    this.renderMessages();
    
    input.value = '';
    this.lastMessageTime = now;
  }
  
  scrollToBottom() {
    const container = document.getElementById('chatMessages');
    container.scrollTop = container.scrollHeight;
  }
  
  showNewMessageNotification() {
    const container = document.getElementById('chatMessages').parentElement;
    let notification = container.querySelector('.new-message-notification');
    
    if (!notification) {
      notification = document.createElement('div');
      notification.className = 'new-message-notification';
      notification.innerHTML = `
        <span>Neue Nachrichten</span>
        <button class="scroll-down-btn" aria-label="Zu neuen Nachrichten scrollen">↓</button>
      `;
      
      // Add click handler to scroll to bottom
      notification.addEventListener('click', () => {
        this.scrollToBottom();
        this.isUserScrolledUp = false;
        this.hasNewMessages = false;
        this.hideNewMessageNotification();
      });
      
      container.appendChild(notification);
    }
    
    notification.style.display = 'flex';
  }
  
  hideNewMessageNotification() {
    const container = document.getElementById('chatMessages').parentElement;
    const notification = container.querySelector('.new-message-notification');
    if (notification) {
      notification.style.display = 'none';
    }
  }
  
  // ===== USER MANAGEMENT =====
  showGuestModal() {
    const modal = document.getElementById('guestModal');
    const overlay = document.getElementById('modalOverlay');
    
    this.renderColorOptions();
    
    modal.classList.add('active');
    overlay.classList.add('active');
  }
  
  hideGuestModal() {
    const modal = document.getElementById('guestModal');
    const overlay = document.getElementById('modalOverlay');
    
    modal.classList.remove('active');
    overlay.classList.remove('active');
  }
  
  renderColorOptions() {
    const container = document.getElementById('colorOptions');
    container.innerHTML = '';
    
    this.guestColors.forEach((color, index) => {
      const option = document.createElement('div');
      option.className = 'color-option';
      option.style.backgroundColor = color;
      option.dataset.color = color;
      
      if (index === 0) {
        option.classList.add('selected');
      }
      
      option.addEventListener('click', () => {
        document.querySelectorAll('.color-option').forEach(opt => {
          opt.classList.remove('selected');
        });
        option.classList.add('selected');
      });
      
      container.appendChild(option);
    });
  }
  
  saveGuestProfile() {
    const nickname = document.getElementById('nicknameInput').value.trim();
    const selectedColor = document.querySelector('.color-option.selected');
    
    if (!nickname) {
      this.showToast('Bitte gib einen Nickname ein');
      return;
    }
    
    if (nickname.length < 2) {
      this.showToast('Der Nickname muss mindestens 2 Zeichen lang sein');
      return;
    }
    
    this.user = {
      displayName: nickname,
      color: selectedColor.dataset.color,
      type: 'guest'
    };
    
    this.hideGuestModal();
    this.sendMessage(); // Send the message that triggered the modal
  }
  
  getFilteredChannels() {
    let channels = [...this.channels]; // Create a copy to avoid modifying original
    
    switch (this.currentFilter) {
      case 'beliebteste':
        // Cache the sort order on first load or when refreshed
        if (!this.beliebtesteSortOrder) {
          // Sort by viewer count (highest to lowest)
          this.beliebtesteSortOrder = channels.sort((a, b) => {
            const aCount = this.parseViewerCount(a.viewers);
            const bCount = this.parseViewerCount(b.viewers);
            return bCount - aCount; // Descending order (most to least)
          });
        }
        return this.beliebtesteSortOrder;
        
      case 'a-z':
        return channels.sort((a, b) => a.name.localeCompare(b.name));
        
      case 'favoriten':
        return channels.filter(channel => this.favorites.has(channel.id));
        
      default:
        return channels;
    }
  }
  
  parseViewerCount(viewerString) {
    // Convert viewer strings like "2.1k" or "1500" to numbers for sorting
    const cleanString = viewerString.replace(/[^\d.k]/g, '');
    if (cleanString.includes('k')) {
      return parseFloat(cleanString.replace('k', '')) * 1000;
    }
    return parseInt(cleanString) || 0;
  }

  // ===== SIMULATION & HELPERS =====
  simulateMessages() {
    // Initialize empty messages for all channels - start blank!
    this.channels.forEach(channel => {
      this.messages[channel.id] = [];
    });
    
    // Track recent messages to prevent repetition
    this.recentMessages = [];
    
    // Start message simulation with 3-7 second intervals
    this.startMessageSimulation();
  }
  
  startMessageSimulation() {
    const sendRandomMessage = () => {
      this.simulateNewMessage();
      
      // Schedule next message in 3-7 seconds
      const nextDelay = Math.random() * 4000 + 3000; // 3-7 seconds
      setTimeout(sendRandomMessage, nextDelay);
    };
    
    // Start the first message after 5 seconds
    setTimeout(sendRandomMessage, 5000);
  }
  
  getProgramSpecificMessages(channelId, programName) {
    const messageTemplates = {
      // News programs
      'heute journal': [
        'Sehr wichtige Nachrichten heute 📰',
        'Das hätte ich nicht erwartet!',
        'Endlich wird darüber berichtet',
        'Claus Kleber macht das super',
        'Die Grafiken sind sehr übersichtlich',
        'Interessanter Beitrag über...',
        'Das betrifft uns alle',
        'Danke für die Einordnung!'
      ],
      'Tagesschau': [
        'Klassisch und zuverlässig 👍',
        'Die Tagesschau läuft seit 1952!',
        'Immer pünktlich um 20 Uhr',
        'Sehr sachliche Berichterstattung',
        'Das Wichtigste kompakt zusammengefasst',
        'ARD Qualitätsjournalismus',
        'Sprecher heute sehr gut',
        'Kurz und informativ'
      ],
      'RTL Aktuell': [
        'RTL berichtet immer sehr nah dran',
        'Peter Kloeppel ist Legende! 🎤',
        'Gute Mischung aus News und Menschen',
        'Das hätte ich gerne gewusst',
        'RTL macht das sehr verständlich',
        'Emotionale Berichterstattung',
        'Interessante Perspektive',
        'Das bewegt die Menschen'
      ],
      
      // Entertainment shows
      'Berlin - Tag & Nacht': [
        'Diese Serie ist so verrückt! 😂',
        'Wer schaut das noch? 🙈',
        'RTL2 Reality at its best',
        'Die Charaktere sind schon speziell',
        'Guilty pleasure TV 📺',
        'Berlin Mitte Drama',
        'Das ist so unrealistisch',
        'Aber irgendwie unterhaltsam'
      ],
      'Galileo': [
        'Aiman Abdallah erklärt das super! 🧠',
        'Wieder was gelernt heute',
        'Interessante Experimente',
        'Das wusste ich noch nicht',
        'Wissenschaft verständlich erklärt',
        'Coole Reportage!',
        'ProSieben Wissen',
        'Sehr informativ und unterhaltsam'
      ],
      'Das perfekte Dinner': [
        'Das Menü sieht lecker aus! 🍽️',
        'Würde ich auch gerne kochen',
        'Die Bewertungen sind hart',
        'VOX Kochshow Klassiker',
        'Schöne Wohnung!',
        'Das Dessert ist perfekt',
        'Interessante Gespräche',
        'Gute Stimmung am Tisch'
      ],
      'Abenteuer Leben': [
        'Spannende Reportagen! 🌍',
        'Kabel Eins zeigt die Welt',
        'Das ist wirklich interessant',
        'Hätte ich nicht gedacht',
        'Gute Dokumentation',
        'Faszinierende Menschen',
        'Das Leben schreibt Geschichten',
        'Sehr sehenswert!'
      ],
      'Joko & Klaas gegen ProSieben': [
        'Die beiden sind einfach genial! 😄',
        'ProSieben vs Joko & Klaas',
        'Wer gewinnt heute?',
        'Immer für Überraschungen gut',
        'Kreative Challenges',
        'Das hätte ich nicht erwartet',
        'Entertainment pur!',
        'Joko und Klaas sind die Besten'
      ]
    };
    
    // Generic messages for any program
    const genericMessages = [
      'Hallo alle zusammen! 👋',
      'Jemand da?',
      'Schönen Abend! ✨',
      'Was läuft denn hier?',
      'Interessant!',
      'Das schaue ich gerne',
      'Gute Sendung heute',
      'Hat jemand das gesehen?',
      'Wie findet ihr das?',
      'Spannend! 🤔',
      'Das ist neu für mich',
      'Danke für den Tipp!',
      'Stimme zu! 👍',
      'Sehe ich anders',
      'Guter Punkt!',
      'Das hätte ich nicht gedacht',
      'Sehr gut gemacht',
      'Qualität hat ProSieben/RTL/ARD...',
      'Läuft bei mir nebenbei',
      'Perfekt zum Entspannen'
    ];
    
    return messageTemplates[programName] || genericMessages;
  }
  
  simulateNewMessage() {
    // Only add messages to the currently viewed channel
    if (!this.currentChannel) return;
    
    const channelId = this.currentChannel.id;
    const programName = this.currentChannel.program;
    
    // Get program-specific messages
    const availableMessages = this.getProgramSpecificMessages(channelId, programName);
    
    // Filter out recently used messages (last 8 messages)
    const recentTexts = this.recentMessages.slice(-8).map(msg => msg.text);
    const unusedMessages = availableMessages.filter(text => !recentTexts.includes(text));
    
    // If all messages were used recently, reset and use all messages
    const messagesToUse = unusedMessages.length > 0 ? unusedMessages : availableMessages;
    
    // German TV viewer names
    const germanNames = [
      'TVFan_Munich', 'BerlinWatcher', 'HamburgViewer', 'KölnCouch', 'FrankfurtTV',
      'StuttgartStream', 'DüsseldorfDaily', 'DortmundDrama', 'LeipzigLive', 'DresdenDaily',
      'NürnbergNews', 'BremenBinge', 'HannoverHD', 'WürzburgWatch', 'AugsburgApp',
      'KarlsruheKino', 'WiesbadenWatch', 'MainzMedia', 'KielKlick', 'RostockRemote'
    ];
    
    const selectedText = messagesToUse[Math.floor(Math.random() * messagesToUse.length)];
    const selectedName = germanNames[Math.floor(Math.random() * germanNames.length)];
    
    const message = {
      id: Date.now(),
      text: selectedText,
      displayName: selectedName,
      color: this.guestColors[Math.floor(Math.random() * this.guestColors.length)],
      timestamp: Date.now()
    };
    
    // Add to recent messages for repetition prevention
    this.recentMessages.push(message);
    
    // Keep only last 12 messages in recent history
    if (this.recentMessages.length > 12) {
      this.recentMessages = this.recentMessages.slice(-12);
    }
    
    // Add message to current channel
    if (!this.messages[channelId]) {
      this.messages[channelId] = [];
    }
    
    this.messages[channelId].push(message);
    
    // Update UI since we're viewing this channel
    this.renderMessages();
    
    // Update viewer counts randomly
    this.updateViewerCounts();
  }
  
  updateViewerCounts() {
    // Only update viewer counts occasionally (20% chance per message)
    if (Math.random() > 0.2) return;
    
    this.channels.forEach(channel => {
      // Only change viewer count for some channels (30% chance per channel)
      if (Math.random() > 0.3) return;
      
      const currentCount = parseInt(channel.viewers.replace('k', '')) * (channel.viewers.includes('k') ? 1000 : 1);
      const change = Math.random() > 0.5 ? 1 : -1; // Only +1 or -1 viewer
      const newCount = Math.max(100, currentCount + change);
      
      if (newCount >= 1000) {
        channel.viewers = (newCount / 1000).toFixed(1) + 'k';
      } else {
        channel.viewers = newCount.toString();
      }
    });
    
    // Re-render channels if we're on the main screen
    if (this.currentScreen === 'channelSelection') {
      this.renderChannels();
    }
    
    // Update chat header if we're in a channel
    if (this.currentChannel) {
      document.getElementById('viewerCount').textContent = this.currentChannel.viewers;
    }
  }
  
  updateProgress() {
    // Simulate progress bar updates every minute
    setInterval(() => {
      this.channels.forEach(channel => {
        channel.progress = Math.min(100, channel.progress + Math.random() * 2);
        if (channel.progress >= 100) {
          // Simulate new program
          channel.progress = 0;
          const programs = ['Nachrichten', 'Dokumentation', 'Talk Show', 'Serie', 'Film'];
          channel.program = programs[Math.floor(Math.random() * programs.length)];
        }
      });
      
      if (this.currentScreen === 'channelSelection') {
        this.renderChannels();
      }
      
      if (this.currentChannel) {
        this.updateChatHeader();
      }
    }, 60000); // Every minute
  }
  
  showToast(message) {
    // Simple toast notification
    const toast = document.createElement('div');
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--surface-elevated);
      color: var(--text-primary);
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: var(--shadow-lg);
      z-index: 10000;
      border: 1px solid var(--border);
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }
  
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// ===== INITIALIZE APP =====
document.addEventListener('DOMContentLoaded', () => {
  new TVChatApp();
});

// ===== SERVICE WORKER REGISTRATION (OPTIONAL) =====
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Service worker could be added here for offline functionality
  });
}
