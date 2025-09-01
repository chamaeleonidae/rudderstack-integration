/**
 * Chameleon → RudderStack Client-Side Integration
 * 
 * Mirrors the Segment integration pattern but forwards events TO RudderStack
 * This would typically live in integrations.js/sources/rudderstack.js
 */

class ChameleonRudderstackIntegration {
  constructor(config = {}) {
    this.config = config;
    this.writeKey = config.writeKey;
    this.dataPlaneUrl = config.dataPlaneUrl || 'https://api.rudderstack.com'; // Default cloud URL
    this.isInitialized = false;
    this.eventQueue = [];
  }

  /**
   * Initialize RudderStack JavaScript SDK
   */
  async initialize() {
    if (!this.writeKey) {
      console.warn('Chameleon → RudderStack: No write key provided, integration disabled');
      return;
    }

    try {
      // Load RudderStack JavaScript SDK
      await this.loadRudderstackSDK();
      
      // Initialize with write key
      window.rudderanalytics.load(this.writeKey, this.dataPlaneUrl);
      
      // Process any queued events
      this.processEventQueue();
      
      // Hook into Chameleon events
      this.setupChameleonHooks();
      
      this.isInitialized = true;
      console.log('Chameleon → RudderStack integration initialized');
      
    } catch (error) {
      console.error('Failed to initialize Chameleon → RudderStack integration:', error);
    }
  }

  /**
   * Dynamically load RudderStack JavaScript SDK
   */
  loadRudderstackSDK() {
    return new Promise((resolve, reject) => {
      // Don't load if already present
      if (window.rudderanalytics) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `${this.dataPlaneUrl}/v1/js-integrations/rudderstack.min.js`;
      script.async = true;
      
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load RudderStack SDK'));
      
      document.head.appendChild(script);
    });
  }

  /**
   * Hook into Chameleon's event system
   * This mirrors how Segment integration hooks into window.chmln
   */
  setupChameleonHooks() {
    if (!window.chmln) {
      console.warn('Chameleon SDK not found, cannot hook into events');
      return;
    }

    // Store original methods
    const originalIdentify = window.chmln.identify;
    const originalTrack = window.chmln.track;
    const originalSet = window.chmln.set;

    // Hook into identify events
    window.chmln.identify = (userId, traits) => {
      // Call original Chameleon method
      if (originalIdentify) {
        originalIdentify.call(window.chmln, userId, traits);
      }
      
      // Forward to RudderStack
      this.forwardIdentify(userId, traits);
    };

    // Hook into track events  
    window.chmln.track = (eventName, properties) => {
      // Call original Chameleon method
      if (originalTrack) {
        originalTrack.call(window.chmln, eventName, properties);
      }
      
      // Forward to RudderStack
      this.forwardTrack(eventName, properties);
    };

    // Hook into company/group events via set method
    window.chmln.set = (data) => {
      // Call original Chameleon method
      if (originalSet) {
        originalSet.call(window.chmln, data);
      }
      
      // Forward company data to RudderStack as group events
      if (data && data.company) {
        this.forwardGroup(data.company);
      }
    };

    // Hook into Chameleon experience events
    this.setupExperienceEventHooks();
  }

  /**
   * Hook into Chameleon experience lifecycle events
   */
  setupExperienceEventHooks() {
    // Listen for Chameleon experience events
    if (window.chmln && window.chmln.on) {
      // Experience started
      window.chmln.on('tour:started', (data) => {
        this.forwardTrack('Experience Started', {
          experience_id: data.tour_id,
          experience_name: data.tour_name,
          experience_type: 'tour'
        });
      });

      // Experience completed
      window.chmln.on('tour:completed', (data) => {
        this.forwardTrack('Experience Completed', {
          experience_id: data.tour_id,
          experience_name: data.tour_name,
          experience_type: 'tour'
        });
      });

      // Experience dismissed
      window.chmln.on('tour:dismissed', (data) => {
        this.forwardTrack('Experience Dismissed', {
          experience_id: data.tour_id,
          experience_name: data.tour_name,
          experience_type: 'tour'
        });
      });

      // Button clicks
      window.chmln.on('button:clicked', (data) => {
        this.forwardTrack('Experience Button Clicked', {
          experience_id: data.tour_id,
          button_text: data.button_text,
          button_action: data.action
        });
      });

      // Form submissions
      window.chmln.on('form:submitted', (data) => {
        this.forwardTrack('Experience Form Submitted', {
          experience_id: data.tour_id,
          form_data: data.form_data
        });
      });
    }
  }

  /**
   * Forward identify events to RudderStack
   */
  forwardIdentify(userId, traits = {}) {
    const event = {
      type: 'identify',
      userId,
      traits,
      timestamp: new Date().toISOString(),
      context: {
        source: 'chameleon'
      }
    };

    if (this.isInitialized && window.rudderanalytics) {
      window.rudderanalytics.identify(userId, traits);
    } else {
      this.eventQueue.push(event);
    }
  }

  /**
   * Forward track events to RudderStack
   */
  forwardTrack(eventName, properties = {}) {
    const event = {
      type: 'track',
      event: eventName,
      properties,
      timestamp: new Date().toISOString(),
      context: {
        source: 'chameleon'
      }
    };

    if (this.isInitialized && window.rudderanalytics) {
      window.rudderanalytics.track(eventName, properties);
    } else {
      this.eventQueue.push(event);
    }
  }

  /**
   * Forward group/company events to RudderStack
   */
  forwardGroup(companyData) {
    if (!companyData || !companyData.uid) return;

    const event = {
      type: 'group',
      groupId: companyData.uid,
      traits: companyData,
      timestamp: new Date().toISOString(),
      context: {
        source: 'chameleon'
      }
    };

    if (this.isInitialized && window.rudderanalytics) {
      window.rudderanalytics.group(companyData.uid, companyData);
    } else {
      this.eventQueue.push(event);
    }
  }

  /**
   * Process any events that were queued before initialization
   */
  processEventQueue() {
    if (!window.rudderanalytics) return;

    this.eventQueue.forEach(event => {
      try {
        switch (event.type) {
          case 'identify':
            window.rudderanalytics.identify(event.userId, event.traits);
            break;
          case 'track':
            window.rudderanalytics.track(event.event, event.properties);
            break;
          case 'group':
            window.rudderanalytics.group(event.groupId, event.traits);
            break;
        }
      } catch (error) {
        console.error('Error processing queued event:', error);
      }
    });

    this.eventQueue = [];
  }
}

/**
 * Global initialization function
 * This would be called from the dashboard when the integration is enabled
 */
window.initializeChameleonRudderstackIntegration = function(config) {
  if (!config.writeKey) {
    console.warn('RudderStack write key required for Chameleon integration');
    return;
  }

  const integration = new ChameleonRudderstackIntegration(config);
  integration.initialize();
  
  // Store reference globally for debugging
  window.chameleonRudderstackIntegration = integration;
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChameleonRudderstackIntegration;
}