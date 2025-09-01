# Chameleon Integrations Architecture Guide

> **Purpose**: Enable non-technical stakeholders to work with AI agents to build new Chameleon integrations by understanding existing patterns, components, and requirements.

## 📋 **Current Integration Inventory**

### **Data & Analytics**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **Amplitude** | Send Chameleon events to Amplitude for analytics | Backend Data Pipeline | Outbound | `ultraviolet`, `dashboard` | OAuth, event forwarding, config UI |
| **Heap** | Sync user cohorts from Heap for targeting | Backend Data Pipeline | Inbound | `ultraviolet`, `dashboard` | API polling, cohort sync, config UI |
| **Mixpanel** | Send events and import cohorts | Backend Data Pipeline | Bidirectional | `ultraviolet`, `dashboard` | Event forwarding, cohort import, config UI |
| **Segment** | Send Chameleon data to Segment analytics | Client-side Analytics | Outbound | `chmln.js`, `observe`, `dashboard` | Integrations decorator, direct endpoints, config UI |
| **RudderStack** | Bidirectional data sync with RudderStack | Client-side Analytics + Webhooks | Bidirectional | `chmln.js`, `observe`, `dashboard`, `integrations.js` | Integrations decorator, webhook endpoints, config UI, rights-based access |
| **Freshpaint** | Privacy-compliant analytics integration | Backend Data Pipeline | Outbound | `dashboard` | Event forwarding, config UI |
| **Fullstory** | Session replay integration | Frontend Widget | Bidirectional | `integrations.js`, `dashboard` | Widget integration, config UI |
| **Google Analytics** | Web analytics integration | Frontend Widget | Outbound | `integrations.js`, `dashboard` | GA tracking, config UI |

### **Forms & Scheduling**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **Calendly** | Schedule meetings via button actions | Frontend Modal + Backend Events | Bidirectional | `integrations.js`, `ultraviolet`, `dashboard` | Modal launcher, webhook handler, config UI |
| **Typeform** | Embed forms and collect responses | Frontend Modal | Outbound | `integrations.js`, `dashboard` | Modal embed, config UI |
| **G2** | Display G2 reviews and ratings | Frontend Modal | Inbound | `integrations.js`, `dashboard` | Review display, config UI |
| **ChiliPiper** | Advanced meeting scheduling | Frontend Modal | Bidirectional | `integrations.js`, `dashboard` | Modal launcher, config UI |

### **CRM & Automation**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **HubSpot** | Sync contacts, lists, and trigger workflows | Backend Data Pipeline | Bidirectional | `ultraviolet`, `dashboard` | OAuth, contact sync, list import, config UI |
| **Salesforce** | CRM data sync and automation triggers | Backend Data Pipeline | Bidirectional | `ultraviolet`, `dashboard` | OAuth, data sync, automation, config UI |
| **Customer.io** | Email automation and user data sync | Backend Data Pipeline | Bidirectional | `dashboard` | Webhook setup, config UI |
| **Zapier** | Connect to 5000+ apps via Zapier | Backend Webhook | Outbound | `dashboard` | Webhook configuration, config UI |
| **Census** | Reverse ETL for data warehouses | Backend Data Pipeline | Inbound | `dashboard` | Data warehouse sync, config UI |
| **Hightouch** | Customer data platform integration | Backend Data Pipeline | Inbound | `dashboard` | CDP sync, config UI |
| **Fivetran** | Automated data pipeline | Backend Data Pipeline | Inbound | `dashboard` | ETL configuration, config UI |

### **Demo & Presentations**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **Arcade** | Interactive demo creation and embedding | Frontend Modal | Bidirectional | `integrations.js`, `dashboard` | Demo embed, config UI |
| **Loom** | Video recording and sharing | Frontend Modal | Outbound | `integrations.js`, `dashboard` | Video embed, config UI |
| **Figma** | Design file embedding and collaboration | Frontend Modal | Inbound | `integrations.js`, `dashboard` | File embed, config UI |
| **Navattic** | Interactive product tours | Frontend Modal | Bidirectional | `integrations.js`, `dashboard` | Tour embed, config UI |
| **Pitch** | Presentation sharing | Frontend Modal | Inbound | `integrations.js`, `dashboard` | Presentation embed, config UI |
| **Notion** | Documentation and workspace embedding | Frontend Modal | Inbound | `integrations.js`, `dashboard` | Content embed, config UI |

### **Help & Support**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **Intercom** | Customer support chat integration | Frontend Widget | Bidirectional | `integrations.js`, `dashboard` | Chat widget, user data sync, config UI |
| **Zendesk** | Support ticket and knowledge base | Backend Data Pipeline + Frontend | Bidirectional | `ultraviolet`, `integrations.js`, `dashboard` | Ticket sync, widget embed, config UI |
| **HelpScout** | Customer support platform | Backend Data Pipeline | Bidirectional | `ultraviolet`, `dashboard` | Contact sync, config UI |
| **Document360** | Knowledge base integration | Frontend Modal | Inbound | `integrations.js`, `dashboard` | KB embed, config UI |
| **README** | Documentation platform | Backend Data Pipeline | Bidirectional | `ultraviolet`, `dashboard` | Content sync, config UI |
| **GitBook** | Documentation hosting | Frontend Modal | Inbound | `integrations.js`, `dashboard` | Content embed, config UI |

### **SSO**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **Okta SAML** | Enterprise SSO authentication | Backend Auth | Inbound | `edit`, `dashboard` | SAML auth, config UI |
| **Azure SAML** | Microsoft enterprise SSO | Backend Auth | Inbound | `edit`, `dashboard` | SAML auth, config UI |
| **Auth0 SAML** | Identity platform SSO | Backend Auth | Inbound | `edit`, `dashboard` | SAML auth, config UI |
| **Generic SAML** | Custom SAML providers | Backend Auth | Inbound | `edit`, `dashboard` | SAML auth, config UI |

### **Custom**
| Integration | Description | Type | Direction | Repos | Components |
|-------------|-------------|------|-----------|-------|------------|
| **API Tokens** | Custom API access management | Backend Auth | N/A | `edit`, `dashboard` | Token generation, permissions UI |
| **Webhooks** | Custom webhook endpoints | Backend Webhook | Inbound/Outbound | `observe`, `dashboard` | Webhook handlers, config UI |
| **Custom Code** | JavaScript code execution | Frontend Runtime | Custom | `chmln.js`, `dashboard` | Code execution, config UI |

---

## 🔧 **Integration Implementation Patterns**

### **Pattern 1: Frontend Modal Actions** 
**Use Case**: Launch third-party tools within Chameleon Experiences  
**Examples**: Calendly, Typeform, Loom, Figma

**Components Required**:
- **integrations.js/sources/[name].js**: Modal launch logic, iframe handling
- **dashboard/pages/integrations/Integrations[Name].jsx**: Configuration UI
- **dashboard/lib/integrationsInfo.jsx**: Integration metadata entry

**Implementation Steps**:
1. Create source file with modal launching logic
2. Add dashboard configuration page
3. Register in integrationsInfo.jsx with category and metadata
4. Test modal integration within Chameleon Experiences

### **Pattern 2: Backend Data Pipeline**
**Use Case**: Sync data between Chameleon and external systems  
**Examples**: HubSpot lists, Amplitude events, Salesforce contacts

**Components Required**:
- **ultraviolet/app/resources/[name]/**: API client, data sync logic, error handling
- **ultraviolet/app/workers/**: Background job processing
- **dashboard/pages/integrations/**: OAuth setup and configuration UI
- **dashboard/lib/integrationsInfo.jsx**: Integration metadata and status checks

**Implementation Steps**:
1. Create resource classes for external API interaction
2. Implement OAuth flow or API key authentication
3. Build data sync workers with error handling
4. Create dashboard configuration and status UI
5. Add to integrationsInfo.jsx with sync status checks

### **Pattern 3: Frontend Widget Integration**
**Use Case**: Enhance Chameleon with third-party widgets  
**Examples**: Intercom chat, Fullstory session replay

**Components Required**:
- **integrations.js/sources/[name].js**: Widget initialization and API calls
- **dashboard/pages/integrations/**: Widget configuration UI
- **chmln.js**: Runtime widget management (if needed)

**Implementation Steps**:
1. Create widget integration logic in integrations.js
2. Handle widget API initialization and configuration
3. Build dashboard configuration for widget settings
4. Test widget behavior within Chameleon context

### **Pattern 4: Backend Webhook Handler**
**Use Case**: Receive real-time events from external systems  
**Examples**: Customer.io webhooks, Zapier triggers

**Components Required**:
- **observe/app/controllers/**: Webhook endpoint handlers
- **observe/app/models/**: Data processing and validation
- **dashboard/pages/integrations/**: Webhook URL display and configuration

**Implementation Steps**:
1. Create webhook endpoint in observe/app/controllers/
2. Implement data validation and processing logic
3. Add webhook URL configuration in dashboard
4. Handle authentication and error scenarios

### **Pattern 5: SSO Authentication**
**Use Case**: Enterprise identity provider integration  
**Examples**: Okta, Azure, Auth0 SAML

**Components Required**:
- **edit/app/**: SAML/OAuth authentication logic
- **dashboard/pages/integrations/**: SSO configuration UI
- **Multiple repos**: User session management

**Implementation Steps**:
1. Implement SAML/OAuth protocol handling in edit/
2. Create SSO configuration UI in dashboard
3. Handle user provisioning and session management
4. Test authentication flow end-to-end

---

## 🛠 **AI Agent Implementation Guide**

### **⚠️ CRITICAL: Read This First to Avoid Common Mistakes**

**1. Outbound Event Forwarding (Chameleon → External)**
- **❌ NEVER**: Build ultraviolet workers or custom API clients
- **✅ ALWAYS**: Use `chmln.js/decorators/integrations.js` client-side forwarding
- **Pattern**: `track('integration_name', (a,b) => { window.externalSDK.track(a, b); });`
- **Examples**: Segment, Amplitude, Mixpanel ALL use this pattern

**2. Inbound Data (External → Chameleon)**  
- **❌ NEVER**: Build custom controllers for standard webhooks
- **✅ ALWAYS**: Use existing `/v3/hooks/{profiles,events,companies}` endpoints
- **Authentication**: `X-Account-Secret` header (already handled)
- **Only build custom controllers**: For special routing like Segment direct endpoints

**3. Rights-Based Access Control (CRITICAL)**
- **Required**: Every integration needs `integration_[name]` right
- **Default**: Rights are OFF (integration hidden)
- **Dashboard**: `enabled: (config) => rights.includes('integration_name') ? config.dest_enabled : null`
- **Client-side**: Automatically handled by `chmln.lib.Rights.integration()`

### **🔍 Implementation Decision Tree:**

**Question 1: What direction is the data flowing?**
- **Inbound (External → Chameleon)**: Use existing webhook endpoints + transformer
- **Outbound (Chameleon → External)**: Use integrations decorator + customer's existing SDK
- **Bidirectional**: Combine both approaches (like RudderStack, Amplitude, Segment)

**Question 2: Does customer already have the external tool installed?**
- **Yes (Analytics tools)**: Use existing SDK, don't load anything
- **No (Modal tools)**: Load SDK or open modals as needed

**Question 3: Is this a standard analytics integration?**
- **Yes**: Follow Pattern 3 (Frontend Widget) + existing webhooks
- **No**: Determine if Pattern 1 (Modal), Pattern 2 (Backend Pipeline), etc.

### **📋 Mandatory Implementation Checklist:**

**For Every Integration:**
1. ✅ **Rights function** in `integrationsInfo.jsx`
2. ✅ **Integration entry** in `integrationsInfo.jsx` with rights-based `enabled` function
3. ✅ **Brand assets** (3 variants: icon, logo, opt)
4. ✅ **Integration source** (even if minimal) in `integrations.js/sources/`
5. ✅ **Testing** in all relevant spec files

**For Bidirectional Analytics Integrations:**
6. ✅ **Decorator entries** in `chmln.js/decorators/integrations.js`
7. ✅ **Dashboard component** with inbound/outbound sections
8. ✅ **Actions & reducers** for state management
9. ✅ **Webhook transformer** (if external repo needed)

### **🚫 Common AI Agent Mistakes to Avoid:**

**1. Building Server-Side Event Forwarding**
- **Wrong**: ultraviolet workers, API clients, background jobs
- **Right**: Client-side forwarding via integrations decorator

**2. Custom Webhook Controllers**  
- **Wrong**: New controllers for standard identify/track/group events
- **Right**: Use existing webhook infrastructure

**3. Loading Third-Party SDKs**
- **Wrong**: Loading customer's existing analytics SDKs
- **Right**: Assume SDK exists, add safety checks

**4. Forgetting Rights System**
- **Wrong**: Integration visible to all accounts
- **Right**: Rights-based access control (off by default)

**5. Inconsistent Asset Naming**
- **Wrong**: Custom icon names or missing variants
- **Right**: `[name]-icon.svg`, `[name]-logo.svg`, `[name]-opt.svg`

### **📁 Key Files AI Agents Should Examine First**:
- **Integration Architecture**: `chmln.js/decorators/integrations.js` (MOST CRITICAL)
- **Dashboard Patterns**: `dashboard/src/pages/integrations/IntegrationsSegment.jsx`
- **Rights Implementation**: `dashboard/src/lib/integrationsInfo.jsx` (amplitudeEnabled function)
- **Testing Patterns**: `chmln.js/spec/decorators/integrations_spec.js`
- **Asset Examples**: `dashboard/src/assets/svgs/icons/segment-*.svg`

---

## 🚀 **Potential Improvements**

### **Short-term Streamlining**:
1. **Standardized Templates**: Create boilerplate for each integration pattern
2. **Common Auth Library**: Unified OAuth and API key management
3. **Integration Testing Framework**: Automated integration validation
4. **Documentation Standards**: Consistent README and setup guides

### **Medium-term Architecture**:
1. **Integration SDK**: Common library for all integration patterns
2. **Centralized Configuration**: Single source of truth for integration configs
3. **Unified Error Handling**: Consistent error states and user notifications
4. **Performance Monitoring**: Integration health dashboards

### **Long-term Vision**:
1. **Plugin Architecture**: Self-contained integration packages
2. **Integration Marketplace**: Community-contributed integrations
3. **No-Code Integration Builder**: Visual integration creation tools
4. **Real-time Sync Monitoring**: Live integration status and performance

---

## ✅ **Ready for AI Agent Collaboration**

This guide provides the structure needed for you to confidently direct AI agents to:
1. **Understand existing patterns** by examining similar integrations
2. **Choose the right implementation approach** based on use case
3. **Know which repositories need changes** for each integration type
4. **Follow established conventions** while building new integrations
5. **Test and validate** integrations properly before deployment

---

## 🤖 **AI Agent Quick Start**

### **🚀 Step-by-Step Implementation Order**

**Phase 1: Architecture Analysis (5 minutes)**
1. **Identify data direction**: Inbound, Outbound, or Bidirectional?
2. **Check for existing SDK**: Does customer already have this tool installed?
3. **Find reference integration**: Which existing integration is most similar?
4. **Determine repo scope**: Which repositories need changes?

**Phase 2: Core Implementation (15-30 minutes)**
1. **Dashboard integration**: Start with `pages/integrations/Integrations[Name].jsx`
2. **Integration decorator**: Add to `chmln.js/decorators/integrations.js` (if outbound)
3. **Integration source**: Create `integrations.js/sources/[name].js` (even if minimal)
4. **Rights function**: Add to `integrationsInfo.jsx` with access control
5. **Integration entry**: Add to `integrationsInfo.jsx` array

**Phase 3: Assets & Testing (10-15 minutes)**
1. **Brand assets**: Create 3 SVG variants (`[name]-icon.svg`, `[name]-logo.svg`, `[name]-opt.svg`)
2. **Integration tests**: Add to `chmln.js/spec/decorators/integrations_spec.js`
3. **Source tests**: Create `integrations.js/spec/sources/[name]_spec.js`
4. **Actions/reducers**: Add if complex state management needed

### **⚡ AI Agent Efficiency Tips**

**1. Always Start Here:**
```
📁 EXAMINE FIRST:
- chmln.js/decorators/integrations.js (lines 29-46 for track, 56-71 for identify)
- dashboard/src/pages/integrations/IntegrationsSegment.jsx (bidirectional pattern)
- dashboard/src/lib/integrationsInfo.jsx (amplitudeEnabled function for rights)
```

**2. Copy These Exact Patterns:**
```javascript
// In chmln.js/decorators/integrations.js:
track('newintegration', (a,b) => { window.theirSDK && window.theirSDK.track(a, b); });
identify('newintegration', (o) => { window.theirSDK && window.theirSDK.identify(chmln.data.profile.get('uid'), o); });

// In dashboard/src/lib/integrationsInfo.jsx:
const newintegrationEnabled = (config) => {
  if (!config) return null;
  if (!window.app.data.account.rights.includes("integration_newintegration")) return null;
  return config.dest_enabled;
};
```

**3. Asset Requirements (Non-negotiable):**
- `dashboard/src/assets/svgs/icons/[name]-icon.svg` (brand color)
- `dashboard/src/assets/svgs/icons/[name]-logo.svg` (neutral gray)  
- `dashboard/src/assets/svgs/icons/[name]-opt.svg` (currentColor)
- `integrations.js/assets/[name].svg` (brand color)

**4. Testing Checklist:**
```javascript
// Add to chmln.js/spec/decorators/integrations_spec.js beforeEach:
window.theirSDK = jasmine.createSpyObj('theirSDK', ['track', 'identify']);

// Add to afterEach:
delete window.theirSDK;

// Add negative test:
it('should not track to newintegration', () => {
  track();
  expect(window.theirSDK.track.calls.count()).toBe(0);
});
```

### **🎯 Implementation Templates**

**Minimal Analytics Integration (10 minutes):**
```
✅ Add 2 lines to chmln.js/decorators/integrations.js
✅ Create simple integrations.js/sources/[name].js  
✅ Add rights function + entry to integrationsInfo.jsx
✅ Add 3 brand assets
✅ Add basic tests
```

**Full Bidirectional Integration (30 minutes):**
```  
✅ Everything above, plus:
✅ Dashboard component with inbound/outbound sections
✅ Actions & reducers for state management
✅ IncomingWebhooks integration
✅ Error/success states and user feedback
```

**Next Step**: Use this guide to build integrations systematically and avoid the common pitfalls that slow down implementation!