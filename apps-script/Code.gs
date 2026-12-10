/**
 * ============================================================================
 * LifeOS Personal & Business Command Center — Google Apps Script Bridge (Code.gs)
 * Author: Shaikh Abdul Baset
 * ============================================================================
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a blank Google Sheet in your Google Account.
 * 2. Open Extensions -> Apps Script, paste this entire file into Code.gs, and save.
 * 3. Select the function `setupSystem` in the toolbar and click Run.
 * 4. Approve permissions (Google Sheets + Google Drive).
 * 5. Open Execution Log to copy your auto-generated APPS_SCRIPT_SECRET.
 * 6. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 7. Copy the Web App URL and configure APPS_SCRIPT_URL, APPS_SCRIPT_SECRET, and
 *    ADMIN_PASSWORD in your server environment variables.
 *
 * NOTE: Re-running `setupSystem()` is idempotent — it safely adds any new tabs
 * or columns without overwriting existing data.
 */

var INITIAL_SECRET = 'REPLACE_OR_AUTO_GENERATE';
var SCHEMA_VERSION = '2.0.0';
var ROOT_FOLDER_NAME = 'LifeOS_Master_Storage';
var SECRET_PROP_KEY = 'LIFEOS_SECRET_TOKEN';

// ----------------------------------------------------------------------------
// Tab Definitions (Columns & Structural Setup — Zero Dummy Data)
// ----------------------------------------------------------------------------
var SYSTEM_TABS = {
  _System_Config: ['key', 'value', 'updated_at'],
  _Workspaces: [
    'id',
    'slug',
    'name_bn',
    'name_en',
    'category',
    'sheet_tab',
    'drive_folder_id',
    'icon',
    'status',
    'sort_order',
    'created_at',
  ],
  _Schema_Registry: [
    'id',
    'workspace_id',
    'field_key',
    'label_bn',
    'label_en',
    'field_type',
    'options_json',
    'required',
    'sort_order',
    'visible',
    'created_at',
  ],
  Discipline_Habits: [
    'id',
    'title_bn',
    'title_en',
    'domain_id',
    'frequency',
    'target_per_week',
    'active',
    'created_at',
  ],
  Discipline_Habit_Logs: [
    'id',
    'habit_id',
    'log_date',
    'completed',
    'note',
    'updated_at',
  ],
  Routine_Blocks: [
    'id',
    'block_date',
    'start_time',
    'end_time',
    'title',
    'domain_id',
    'priority',
    'status',
    'notes',
    'created_at',
  ],
  Reviews_Journal: [
    'id',
    'period_type',
    'period_label',
    'highlights',
    'lessons',
    'improvements',
    'mood_score',
    'created_at',
    'updated_at',
  ],
  Goals_Milestones: [
    'id',
    'title',
    'domain_id',
    'target_date',
    'progress_percent',
    'status',
    'milestones_json',
    'notes',
    'created_at',
    'updated_at',
  ],
  Finance_Accounts: [
    'id',
    'name',
    'account_type',
    'workspace_id',
    'currency',
    'opening_balance',
    'notes',
    'status',
    'created_at',
  ],
  Finance_Ledger: [
    'id',
    'tx_date',
    'tx_type',
    'account_id',
    'to_account_id',
    'workspace_id',
    'category',
    'amount',
    'currency',
    'exchange_rate',
    'description',
    'receipt_url',
    'created_at',
  ],
  Finance_Budgets: [
    'id',
    'month_key',
    'workspace_id',
    'category',
    'limit_amount',
    'currency',
    'notes',
    'created_at',
  ],
  Finance_Portfolio: [
    'id',
    'asset_class',
    'name',
    'workspace_id',
    'currency',
    'principal_amount',
    'current_value',
    'interest_or_return_pct',
    'due_date',
    'status',
    'notes',
    'updated_at',
  ],
  Domain_Personal: [
    'id',
    'created_at',
    'updated_at',
    'title',
    'category',
    'status',
    'date',
    'notes',
    'drive_file_url',
  ],
  Domain_Family: [
    'id',
    'created_at',
    'updated_at',
    'title',
    'relation_or_event',
    'status',
    'date',
    'notes',
    'drive_file_url',
  ],
  Domain_Social: [
    'id',
    'created_at',
    'updated_at',
    'title',
    'network_or_role',
    'status',
    'date',
    'notes',
    'drive_file_url',
  ],
  Domain_Economic: [
    'id',
    'created_at',
    'updated_at',
    'title',
    'initiative_type',
    'status',
    'date',
    'notes',
    'drive_file_url',
  ],
  Domain_Political: [
    'id',
    'created_at',
    'updated_at',
    'title',
    'area_or_initiative',
    'status',
    'date',
    'notes',
    'drive_file_url',
  ],
  Media_Index: [
    'id',
    'file_name',
    'mime_type',
    'size_bytes',
    'drive_file_id',
    'drive_url',
    'preview_url',
    'workspace_id',
    'tags',
    'uploaded_at',
  ],
  Public_Profile: ['key', 'value', 'updated_at'],
  Public_Projects: [
    'id',
    'title',
    'role_or_tag',
    'description',
    'url',
    'status',
    'sort_order',
    'visible',
    'created_at',
    'updated_at',
  ],
  Public_Experience: [
    'id',
    'entry_type',
    'title',
    'organization',
    'location',
    'start_date',
    'end_date',
    'summary',
    'sort_order',
    'visible',
    'created_at',
    'updated_at',
  ],
  Writings: [
    'id',
    'slug',
    'title',
    'subtitle',
    'category',
    'tags',
    'content_md',
    'cover_url',
    'status',
    'published_at',
    'updated_at',
  ],
  Social_Drafts: [
    'id',
    'platform',
    'workspace_id',
    'title',
    'caption',
    'media_url',
    'scheduled_at',
    'status',
    'external_post_id',
    'created_at',
    'updated_at',
  ],
};

// ----------------------------------------------------------------------------
// 1. One-Click Auto-Provisioner (Run from Apps Script Editor)
// ----------------------------------------------------------------------------
function setupSystem() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Open this script from inside a Google Spreadsheet (Extensions -> Apps Script).');
  }

  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty(SECRET_PROP_KEY);
  if (!secret || (INITIAL_SECRET && INITIAL_SECRET !== 'REPLACE_OR_AUTO_GENERATE' && secret !== INITIAL_SECRET)) {
    if (INITIAL_SECRET && INITIAL_SECRET !== 'REPLACE_OR_AUTO_GENERATE') {
      secret = INITIAL_SECRET;
    } else if (!secret) {
      secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
    }
    props.setProperty(SECRET_PROP_KEY, secret);
  }

  // Provision Drive Folder Structure
  var rootFolder = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
  var personalFolder = getOrCreateFolder_(rootFolder, 'Personal');
  var familySocialPoliticalFolder = getOrCreateFolder_(rootFolder, 'Family_Social_Political');
  var receiptsFolder = getOrCreateFolder_(rootFolder, 'Finance_Receipts');
  var publicFolder = getOrCreateFolder_(rootFolder, 'Public_Media');
  var businessesFolder = getOrCreateFolder_(rootFolder, 'Businesses');

  try {
    publicFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    Logger.log('Notice: Could not set public sharing automatically: ' + err.message);
  }

  // Provision all System Tabs & Headers
  var tabNames = Object.keys(SYSTEM_TABS);
  for (var i = 0; i < tabNames.length; i++) {
    var tabName = tabNames[i];
    ensureSheetWithHeaders_(ss, tabName, SYSTEM_TABS[tabName]);
  }

  // Remove default empty "Sheet1" if safe
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  var nowIso = new Date().toISOString();

  var configEntries = {
    schema_version: SCHEMA_VERSION,
    root_folder_id: rootFolder.getId(),
    root_folder_url: rootFolder.getUrl(),
    personal_folder_id: personalFolder.getId(),
    fsp_folder_id: familySocialPoliticalFolder.getId(),
    receipts_folder_id: receiptsFolder.getId(),
    public_folder_id: publicFolder.getId(),
    businesses_folder_id: businessesFolder.getId(),
    default_currency: 'BDT',
    usd_to_bdt_rate: '120',
    setup_completed_at: nowIso,
  };
  upsertKeyValues_(ss.getSheetByName('_System_Config'), configEntries);

  // Seed structural 5 Core Life Domains ONLY if _Workspaces is empty
  var wsSheet = ss.getSheetByName('_Workspaces');
  if (wsSheet.getLastRow() <= 1) {
    var coreWorkspaces = [
      ['ws_personal', 'personal', 'ব্যক্তিগত জীবন', 'Personal Life', 'life', 'Domain_Personal', personalFolder.getId(), 'User', 'active', 1, nowIso],
      ['ws_family', 'family', 'পারিবারিক জীবন', 'Family Life', 'life', 'Domain_Family', familySocialPoliticalFolder.getId(), 'Home', 'active', 2, nowIso],
      ['ws_social', 'social', 'সামাজিক জীবন', 'Social Life', 'life', 'Domain_Social', familySocialPoliticalFolder.getId(), 'Users', 'active', 3, nowIso],
      ['ws_economic', 'economic', 'অর্থনৈতিক জীবন', 'Economic Life', 'life', 'Domain_Economic', receiptsFolder.getId(), 'Wallet', 'active', 4, nowIso],
      ['ws_political', 'political', 'রাজনৈতিক জীবন', 'Political Life', 'life', 'Domain_Political', familySocialPoliticalFolder.getId(), 'Landmark', 'active', 5, nowIso],
    ];
    wsSheet.getRange(2, 1, coreWorkspaces.length, coreWorkspaces[0].length).setValues(coreWorkspaces);
  }

  // Seed structural Field Schemas ONLY if _Schema_Registry is empty
  var schemaSheet = ss.getSheetByName('_Schema_Registry');
  if (schemaSheet.getLastRow() <= 1) {
    var defaultSchemas = [
      ['fld_per_1', 'ws_personal', 'title', 'শিরোনাম', 'Title', 'text', '[]', true, 1, true, nowIso],
      ['fld_per_2', 'ws_personal', 'category', 'ধরন', 'Category', 'select', '["Health","Learning","Mindset","Document","Other"]', false, 2, true, nowIso],
      ['fld_per_3', 'ws_personal', 'status', 'অবস্থা', 'Status', 'select', '["Active","Planned","Completed","Archived"]', false, 3, true, nowIso],
      ['fld_per_4', 'ws_personal', 'date', 'তারিখ', 'Date', 'date', '[]', false, 4, true, nowIso],
      ['fld_per_5', 'ws_personal', 'notes', 'বিস্তারিত নোট', 'Notes', 'textarea', '[]', false, 5, true, nowIso],
      ['fld_per_6', 'ws_personal', 'drive_file_url', 'সংযুক্ত ফাইল লিংক', 'Attachment URL', 'url', '[]', false, 6, true, nowIso],
      ['fld_fam_1', 'ws_family', 'title', 'বিষয় / ইভেন্ট', 'Topic / Event', 'text', '[]', true, 1, true, nowIso],
      ['fld_fam_2', 'ws_family', 'relation_or_event', 'সম্পর্ক / উপলক্ষ', 'Relation / Occasion', 'text', '[]', false, 2, true, nowIso],
      ['fld_fam_3', 'ws_family', 'status', 'অবস্থা', 'Status', 'select', '["Upcoming","Ongoing","Resolved","Archived"]', false, 3, true, nowIso],
      ['fld_fam_4', 'ws_family', 'date', 'তারিখ', 'Date', 'date', '[]', false, 4, true, nowIso],
      ['fld_fam_5', 'ws_family', 'notes', 'নোট', 'Notes', 'textarea', '[]', false, 5, true, nowIso],
      ['fld_fam_6', 'ws_family', 'drive_file_url', 'সংযুক্ত ফাইল লিংক', 'Attachment URL', 'url', '[]', false, 6, true, nowIso],
      ['fld_soc_1', 'ws_social', 'title', 'কার্যক্রম / সম্পর্ক', 'Initiative / Contact', 'text', '[]', true, 1, true, nowIso],
      ['fld_soc_2', 'ws_social', 'network_or_role', 'নেটওয়ার্ক / ভূমিকা', 'Network / Role', 'text', '[]', false, 2, true, nowIso],
      ['fld_soc_3', 'ws_social', 'status', 'অবস্থা', 'Status', 'select', '["Active","Follow-up","Completed"]', false, 3, true, nowIso],
      ['fld_soc_4', 'ws_social', 'date', 'তারিখ', 'Date', 'date', '[]', false, 4, true, nowIso],
      ['fld_soc_5', 'ws_social', 'notes', 'নোট', 'Notes', 'textarea', '[]', false, 5, true, nowIso],
      ['fld_soc_6', 'ws_social', 'drive_file_url', 'সংযুক্ত ফাইল লিংক', 'Attachment URL', 'url', '[]', false, 6, true, nowIso],
      ['fld_eco_1', 'ws_economic', 'title', 'উদ্যোগ / পরিকল্পনা', 'Initiative / Plan', 'text', '[]', true, 1, true, nowIso],
      ['fld_eco_2', 'ws_economic', 'initiative_type', 'ক্যাটাগরি', 'Initiative Type', 'select', '["Income Stream","Asset Plan","Tax/Legal","Partnership"]', false, 2, true, nowIso],
      ['fld_eco_3', 'ws_economic', 'status', 'অবস্থা', 'Status', 'select', '["Research","Active","Completed"]', false, 3, true, nowIso],
      ['fld_eco_4', 'ws_economic', 'date', 'তারিখ', 'Date', 'date', '[]', false, 4, true, nowIso],
      ['fld_eco_5', 'ws_economic', 'notes', 'নোট', 'Notes', 'textarea', '[]', false, 5, true, nowIso],
      ['fld_eco_6', 'ws_economic', 'drive_file_url', 'সংযুক্ত ফাইল লিংক', 'Attachment URL', 'url', '[]', false, 6, true, nowIso],
      ['fld_pol_1', 'ws_political', 'title', 'বিষয় / কর্মসূচি', 'Topic / Program', 'text', '[]', true, 1, true, nowIso],
      ['fld_pol_2', 'ws_political', 'area_or_initiative', 'এলাকা / ক্ষেত্র', 'Area / Sector', 'text', '[]', false, 2, true, nowIso],
      ['fld_pol_3', 'ws_political', 'status', 'অবস্থা', 'Status', 'select', '["Planned","Active","Completed"]', false, 3, true, nowIso],
      ['fld_pol_4', 'ws_political', 'date', 'তারিখ', 'Date', 'date', '[]', false, 4, true, nowIso],
      ['fld_pol_5', 'ws_political', 'notes', 'নোট', 'Notes', 'textarea', '[]', false, 5, true, nowIso],
      ['fld_pol_6', 'ws_political', 'drive_file_url', 'সংযুক্ত ফাইল লিংক', 'Attachment URL', 'url', '[]', false, 6, true, nowIso],
    ];
    schemaSheet.getRange(2, 1, defaultSchemas.length, defaultSchemas[0].length).setValues(defaultSchemas);
  }

  Logger.log('====================================================');
  Logger.log('LifeOS Setup Completed Successfully!');
  Logger.log('Spreadsheet: ' + ss.getName() + ' (' + ss.getUrl() + ')');
  Logger.log('Drive Root Folder: ' + rootFolder.getUrl());
  Logger.log('APPS_SCRIPT_SECRET: ' + secret);
  Logger.log('====================================================');

  return {
    ok: true,
    spreadsheetName: ss.getName(),
    rootFolderUrl: rootFolder.getUrl(),
    schemaVersion: SCHEMA_VERSION,
  };
}

// ----------------------------------------------------------------------------
// 2. HTTP Entry Points (doGet & doPost)
// ----------------------------------------------------------------------------
function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'LifeOS Google Apps Script Bridge',
    schemaVersion: SCHEMA_VERSION,
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var req = JSON.parse(rawBody);
    var action = req.action || '';
    var payload = req.payload || {};

    if (!verifySecret_(req.secret)) {
      return jsonResponse_({ ok: false, error: 'Unauthorized: Invalid Apps Script secret.' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    switch (action) {
      case 'ping':
        return jsonResponse_({
          ok: true,
          spreadsheetName: ss.getName(),
          sheetCount: ss.getSheets().length,
          schemaVersion: SCHEMA_VERSION,
        });

      case 'bootstrap':
        return jsonResponse_(handleBootstrap_(ss));

      case 'getPublicBundle':
        return jsonResponse_(handleGetPublicBundle_(ss));

      case 'upsertRow':
        return jsonResponse_(handleUpsertRow_(ss, payload));

      case 'deleteRow':
        return jsonResponse_(handleDeleteRow_(ss, payload));

      case 'createWorkspace':
        return jsonResponse_(handleCreateWorkspace_(ss, payload));

      case 'updateWorkspace':
        return jsonResponse_(handleUpdateWorkspace_(ss, payload));

      case 'deleteWorkspace':
        return jsonResponse_(handleDeleteWorkspace_(ss, payload));

      case 'saveSchemaField':
        return jsonResponse_(handleSaveSchemaField_(ss, payload));

      case 'deleteSchemaField':
        return jsonResponse_(handleDeleteSchemaField_(ss, payload));

      case 'uploadMedia':
        return jsonResponse_(handleUploadMedia_(ss, payload));

      case 'deleteMedia':
        return jsonResponse_(handleDeleteMedia_(ss, payload));

      case 'updateConfig':
        return jsonResponse_(handleUpdateConfig_(ss, payload));

      case 'updatePublicProfile':
        return jsonResponse_(handleUpdatePublicProfile_(ss, payload));

      default:
        return jsonResponse_({ ok: false, error: 'Unknown action: ' + action });
    }
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

// ----------------------------------------------------------------------------
// 3. Action Handlers
// ----------------------------------------------------------------------------
function handleBootstrap_(ss) {
  // Ensure new v2 public tabs exist automatically if upgrading from v1
  ensureSheetWithHeaders_(ss, 'Public_Projects', SYSTEM_TABS.Public_Projects);
  ensureSheetWithHeaders_(ss, 'Public_Experience', SYSTEM_TABS.Public_Experience);

  var configRows = readSheetObjects_(ss.getSheetByName('_System_Config'));
  var configMap = {};
  for (var i = 0; i < configRows.length; i++) {
    configMap[configRows[i].key] = configRows[i].value;
  }

  var workspaces = readSheetObjects_(ss.getSheetByName('_Workspaces'));
  var schemas = readSheetObjects_(ss.getSheetByName('_Schema_Registry'));

  var domainRecords = {};
  for (var w = 0; w < workspaces.length; w++) {
    var ws = workspaces[w];
    var tab = ss.getSheetByName(ws.sheet_tab);
    domainRecords[ws.id] = tab ? readSheetObjects_(tab) : [];
  }

  var profileRows = readSheetObjects_(ss.getSheetByName('Public_Profile'));
  var publicProfile = {};
  for (var p = 0; p < profileRows.length; p++) {
    publicProfile[profileRows[p].key] = profileRows[p].value;
  }

  return {
    ok: true,
    data: {
      config: configMap,
      workspaces: workspaces,
      schemas: schemas,
      domainRecords: domainRecords,
      habits: readSheetObjects_(ss.getSheetByName('Discipline_Habits')),
      habitLogs: readSheetObjects_(ss.getSheetByName('Discipline_Habit_Logs')),
      routineBlocks: readSheetObjects_(ss.getSheetByName('Routine_Blocks')),
      reviews: readSheetObjects_(ss.getSheetByName('Reviews_Journal')),
      goals: readSheetObjects_(ss.getSheetByName('Goals_Milestones')),
      accounts: readSheetObjects_(ss.getSheetByName('Finance_Accounts')),
      ledger: readSheetObjects_(ss.getSheetByName('Finance_Ledger')),
      budgets: readSheetObjects_(ss.getSheetByName('Finance_Budgets')),
      portfolio: readSheetObjects_(ss.getSheetByName('Finance_Portfolio')),
      media: readSheetObjects_(ss.getSheetByName('Media_Index')),
      publicProfile: publicProfile,
      publicProjects: readSheetObjects_(ss.getSheetByName('Public_Projects')),
      publicExperience: readSheetObjects_(ss.getSheetByName('Public_Experience')),
      writings: readSheetObjects_(ss.getSheetByName('Writings')),
      socialDrafts: readSheetObjects_(ss.getSheetByName('Social_Drafts')),
    },
  };
}

function handleGetPublicBundle_(ss) {
  var profileRows = readSheetObjects_(ss.getSheetByName('Public_Profile'));
  var publicProfile = {};
  for (var p = 0; p < profileRows.length; p++) {
    publicProfile[profileRows[p].key] = profileRows[p].value;
  }

  var allWritings = readSheetObjects_(ss.getSheetByName('Writings'));
  var publishedWritings = [];
  for (var i = 0; i < allWritings.length; i++) {
    if (String(allWritings[i].status).toLowerCase() === 'published') {
      publishedWritings.push(allWritings[i]);
    }
  }

  var allProjects = readSheetObjects_(ss.getSheetByName('Public_Projects'));
  var visibleProjects = [];
  for (var j = 0; j < allProjects.length; j++) {
    if (String(allProjects[j].visible) !== 'false') {
      visibleProjects.push(allProjects[j]);
    }
  }

  var allExp = readSheetObjects_(ss.getSheetByName('Public_Experience'));
  var visibleExp = [];
  for (var k = 0; k < allExp.length; k++) {
    if (String(allExp[k].visible) !== 'false') {
      visibleExp.push(allExp[k]);
    }
  }

  return {
    ok: true,
    data: {
      publicProfile: publicProfile,
      publicProjects: visibleProjects,
      publicExperience: visibleExp,
      writings: publishedWritings,
    },
  };
}

function handleUpsertRow_(ss, payload) {
  var sheetName = String(payload.sheetName || '').trim();
  var rowObj = payload.row || {};
  if (!sheetName) throw new Error('sheetName is required');

  var sheet = ss.getSheetByName(sheetName);
  if (!sheet && SYSTEM_TABS[sheetName]) {
    sheet = ensureSheetWithHeaders_(ss, sheetName, SYSTEM_TABS[sheetName]);
  }
  if (!sheet) {
    throw new Error('Sheet tab not found: ' + sheetName);
  }

  var nowIso = new Date().toISOString();
  if (!rowObj.id) {
    rowObj.id = 'rec_' + Utilities.getUuid().slice(0, 8);
  }
  if (!rowObj.created_at) {
    rowObj.created_at = nowIso;
  }
  rowObj.updated_at = nowIso;

  var headers = getHeaders_(sheet);
  var objKeys = Object.keys(rowObj);
  var addedHeader = false;
  for (var k = 0; k < objKeys.length; k++) {
    if (headers.indexOf(objKeys[k]) === -1) {
      headers.push(objKeys[k]);
      addedHeader = true;
    }
  }
  if (addedHeader) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }

  var idColIndex = headers.indexOf('id');
  var existingRowIndex = -1;
  if (idColIndex !== -1 && sheet.getLastRow() > 1) {
    var ids = sheet.getRange(2, idColIndex + 1, sheet.getLastRow() - 1, 1).getValues();
    for (var r = 0; r < ids.length; r++) {
      if (String(ids[r][0]) === String(rowObj.id)) {
        existingRowIndex = r + 2;
        break;
      }
    }
  }

  var valuesRow = [];
  for (var h = 0; h < headers.length; h++) {
    var key = headers[h];
    var val = rowObj[key];
    if (val === undefined || val === null) {
      valuesRow.push('');
    } else if (typeof val === 'object') {
      valuesRow.push(JSON.stringify(val));
    } else {
      valuesRow.push(val);
    }
  }

  if (existingRowIndex > 1) {
    sheet.getRange(existingRowIndex, 1, 1, headers.length).setValues([valuesRow]);
  } else {
    sheet.appendRow(valuesRow);
  }

  return { ok: true, row: rowObj };
}

function handleDeleteRow_(ss, payload) {
  var sheetName = String(payload.sheetName || '').trim();
  var id = String(payload.id || '').trim();
  if (!sheetName || !id) throw new Error('sheetName and id are required');

  var sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) {
    return { ok: true, deleted: false };
  }

  var headers = getHeaders_(sheet);
  var idColIndex = headers.indexOf('id');
  if (idColIndex === -1) return { ok: false, error: 'No id column in ' + sheetName };

  var ids = sheet.getRange(2, idColIndex + 1, sheet.getLastRow() - 1, 1).getValues();
  for (var r = ids.length - 1; r >= 0; r--) {
    if (String(ids[r][0]) === id) {
      sheet.deleteRow(r + 2);
      return { ok: true, deleted: true, id: id };
    }
  }

  return { ok: true, deleted: false };
}

function handleCreateWorkspace_(ss, payload) {
  var nameBn = String(payload.name_bn || payload.name_en || '').trim();
  var nameEn = String(payload.name_en || payload.name_bn || '').trim();
  var category = String(payload.category || 'business').trim();
  var icon = String(payload.icon || 'Briefcase').trim();
  if (!nameEn) throw new Error('Workspace name is required');

  var slugBase = nameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!slugBase) slugBase = 'project_' + Utilities.getUuid().slice(0, 6);

  var id = 'ws_' + slugBase + '_' + Utilities.getUuid().slice(0, 4);
  var tabName = 'Biz_' + slugBase.slice(0, 24);
  var suffix = 1;
  while (ss.getSheetByName(tabName)) {
    tabName = 'Biz_' + slugBase.slice(0, 20) + '_' + suffix;
    suffix++;
  }

  var defaultCols = ['id', 'created_at', 'updated_at', 'title', 'category', 'status', 'date', 'amount', 'notes', 'drive_file_url'];
  ensureSheetWithHeaders_(ss, tabName, defaultCols);

  var configRows = readSheetObjects_(ss.getSheetByName('_System_Config'));
  var businessesFolderId = '';
  for (var i = 0; i < configRows.length; i++) {
    if (configRows[i].key === 'businesses_folder_id') {
      businessesFolderId = configRows[i].value;
      break;
    }
  }
  var parentFolder = businessesFolderId
    ? DriveApp.getFolderById(businessesFolderId)
    : getOrCreateFolder_(getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME), 'Businesses');
  var wsFolder = getOrCreateFolder_(parentFolder, nameEn);

  var nowIso = new Date().toISOString();
  var wsSheet = ss.getSheetByName('_Workspaces');
  var sortOrder = wsSheet.getLastRow();

  var wsRow = {
    id: id,
    slug: slugBase,
    name_bn: nameBn,
    name_en: nameEn,
    category: category,
    sheet_tab: tabName,
    drive_folder_id: wsFolder.getId(),
    icon: icon,
    status: 'active',
    sort_order: sortOrder,
    created_at: nowIso,
  };
  handleUpsertRow_(ss, { sheetName: '_Workspaces', row: wsRow });

  var starterFields = [
    { key: 'title', bn: 'শিরোনাম / কাজ', en: 'Title / Task', type: 'text', opts: '[]', req: true, order: 1 },
    { key: 'category', bn: 'ক্যাটাগরি', en: 'Category', type: 'select', opts: '["Operations","Sales","Marketing","Legal","Product"]', req: false, order: 2 },
    { key: 'status', bn: 'অবস্থা', en: 'Status', type: 'select', opts: '["Planned","Active","Review","Completed"]', req: false, order: 3 },
    { key: 'date', bn: 'তারিখ', en: 'Date', type: 'date', opts: '[]', req: false, order: 4 },
    { key: 'amount', bn: 'অর্থের পরিমাণ', en: 'Amount', type: 'number', opts: '[]', req: false, order: 5 },
    { key: 'notes', bn: 'বিস্তারিত নোট', en: 'Notes', type: 'textarea', opts: '[]', req: false, order: 6 },
    { key: 'drive_file_url', bn: 'ফাইল লিংক', en: 'Drive Attachment', type: 'url', opts: '[]', req: false, order: 7 },
  ];

  var createdFields = [];
  for (var f = 0; f < starterFields.length; f++) {
    var sf = starterFields[f];
    var fldObj = {
      id: 'fld_' + Utilities.getUuid().slice(0, 8),
      workspace_id: id,
      field_key: sf.key,
      label_bn: sf.bn,
      label_en: sf.en,
      field_type: sf.type,
      options_json: sf.opts,
      required: sf.req,
      sort_order: sf.order,
      visible: true,
      created_at: nowIso,
    };
    handleUpsertRow_(ss, { sheetName: '_Schema_Registry', row: fldObj });
    createdFields.push(fldObj);
  }

  return { ok: true, workspace: wsRow, schemas: createdFields };
}

function handleUpdateWorkspace_(ss, payload) {
  return handleUpsertRow_(ss, { sheetName: '_Workspaces', row: payload });
}

function handleDeleteWorkspace_(ss, payload) {
  var id = String(payload.id || '').trim();
  if (!id) throw new Error('Workspace id is required');
  var wsSheet = ss.getSheetByName('_Workspaces');
  var rows = readSheetObjects_(wsSheet);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].id === id) {
      rows[i].status = payload.hardDelete ? 'deleted' : 'archived';
      return handleUpsertRow_(ss, { sheetName: '_Workspaces', row: rows[i] });
    }
  }
  return { ok: false, error: 'Workspace not found' };
}

function handleSaveSchemaField_(ss, payload) {
  var field = payload || {};
  if (!field.workspace_id || !field.field_key) {
    throw new Error('workspace_id and field_key are required');
  }
  field.field_key = String(field.field_key)
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  var res = handleUpsertRow_(ss, { sheetName: '_Schema_Registry', row: field });

  var workspaces = readSheetObjects_(ss.getSheetByName('_Workspaces'));
  for (var i = 0; i < workspaces.length; i++) {
    if (workspaces[i].id === field.workspace_id) {
      var targetSheet = ss.getSheetByName(workspaces[i].sheet_tab);
      if (targetSheet) {
        var headers = getHeaders_(targetSheet);
        if (headers.indexOf(field.field_key) === -1) {
          headers.push(field.field_key);
          targetSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        }
      }
      break;
    }
  }

  return res;
}

function handleDeleteSchemaField_(ss, payload) {
  return handleDeleteRow_(ss, { sheetName: '_Schema_Registry', id: payload.id });
}

function handleUploadMedia_(ss, payload) {
  var fileName = String(payload.fileName || 'upload.bin').trim();
  var mimeType = String(payload.mimeType || 'application/octet-stream').trim();
  var base64Data = String(payload.base64Data || '');
  var workspaceId = String(payload.workspaceId || 'ws_personal');
  var tags = String(payload.tags || '');
  var isPublic = Boolean(payload.isPublic);

  if (!base64Data) throw new Error('No file data provided');

  var decoded = Utilities.base64Decode(base64Data);
  var blob = Utilities.newBlob(decoded, mimeType, fileName);

  var targetFolder = null;
  if (isPublic) {
    var cfg = readSheetObjects_(ss.getSheetByName('_System_Config'));
    for (var c = 0; c < cfg.length; c++) {
      if (cfg[c].key === 'public_folder_id' && cfg[c].value) {
        targetFolder = DriveApp.getFolderById(cfg[c].value);
        break;
      }
    }
  } else {
    var workspaces = readSheetObjects_(ss.getSheetByName('_Workspaces'));
    for (var w = 0; w < workspaces.length; w++) {
      if (workspaces[w].id === workspaceId && workspaces[w].drive_folder_id) {
        targetFolder = DriveApp.getFolderById(workspaces[w].drive_folder_id);
        break;
      }
    }
  }

  if (!targetFolder) {
    targetFolder = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
  }

  var file = targetFolder.createFile(blob);
  if (isPublic) {
    try {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    } catch (err) {
      Logger.log('Sharing notice: ' + err.message);
    }
  }

  var fileId = file.getId();
  var mediaRow = {
    id: 'med_' + Utilities.getUuid().slice(0, 8),
    file_name: file.getName(),
    mime_type: mimeType,
    size_bytes: file.getSize(),
    drive_file_id: fileId,
    drive_url: file.getUrl(),
    preview_url: 'https://drive.google.com/uc?export=view&id=' + fileId,
    workspace_id: workspaceId,
    tags: tags,
    uploaded_at: new Date().toISOString(),
  };

  handleUpsertRow_(ss, { sheetName: 'Media_Index', row: mediaRow });
  return { ok: true, media: mediaRow };
}

function handleDeleteMedia_(ss, payload) {
  var id = String(payload.id || '');
  var driveFileId = String(payload.driveFileId || '');
  if (driveFileId) {
    try {
      DriveApp.getFileById(driveFileId).setTrashed(true);
    } catch (err) {
      Logger.log('Drive trash notice: ' + err.message);
    }
  }
  return handleDeleteRow_(ss, { sheetName: 'Media_Index', id: id });
}

function handleUpdateConfig_(ss, payload) {
  upsertKeyValues_(ss.getSheetByName('_System_Config'), payload || {});
  return { ok: true };
}

function handleUpdatePublicProfile_(ss, payload) {
  upsertKeyValues_(ss.getSheetByName('Public_Profile'), payload || {});
  return { ok: true };
}

// ----------------------------------------------------------------------------
// 4. Helper Utilities
// ----------------------------------------------------------------------------
function verifySecret_(incomingSecret) {
  var stored = PropertiesService.getScriptProperties().getProperty(SECRET_PROP_KEY);
  if (!stored || !incomingSecret) return false;
  var a = String(stored);
  var b = String(incomingSecret);
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getOrCreateFolder_(parentFolder, name) {
  var folders = parentFolder.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder.createFolder(name);
}

function ensureSheetWithHeaders_(ss, tabName, requiredHeaders) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    sheet.getRange(1, 1, 1, requiredHeaders.length).setValues([requiredHeaders]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, requiredHeaders.length).setFontWeight('bold').setBackground('#f1f5f9');
  } else {
    var existing = getHeaders_(sheet);
    if (existing.length === 0) {
      sheet.getRange(1, 1, 1, requiredHeaders.length).setValues([requiredHeaders]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, requiredHeaders.length).setFontWeight('bold').setBackground('#f1f5f9');
    } else {
      var changed = false;
      for (var i = 0; i < requiredHeaders.length; i++) {
        if (existing.indexOf(requiredHeaders[i]) === -1) {
          existing.push(requiredHeaders[i]);
          changed = true;
        }
      }
      if (changed) {
        sheet.getRange(1, 1, 1, existing.length).setValues([existing]);
      }
    }
  }
  return sheet;
}

function getHeaders_(sheet) {
  if (!sheet || sheet.getLastColumn() === 0) return [];
  var row = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var clean = [];
  for (var i = 0; i < row.length; i++) {
    if (String(row[i]).trim() !== '') {
      clean.push(String(row[i]).trim());
    }
  }
  return clean;
}

function readSheetObjects_(sheet) {
  if (!sheet || sheet.getLastRow() <= 1 || sheet.getLastColumn() === 0) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var results = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var hasValue = false;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var key = String(headers[c]).trim();
      if (!key) continue;
      var cellVal = row[c];
      if (cellVal instanceof Date) {
        cellVal = cellVal.toISOString();
      }
      if (cellVal !== '' && cellVal !== null && cellVal !== undefined) {
        hasValue = true;
      }
      obj[key] = cellVal;
    }
    if (hasValue) {
      results.push(obj);
    }
  }
  return results;
}

function upsertKeyValues_(sheet, mapObj) {
  if (!sheet || !mapObj) return;
  var nowIso = new Date().toISOString();
  var keys = Object.keys(mapObj);
  var existingRows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues() : [];

  for (var k = 0; k < keys.length; k++) {
    var key = keys[k];
    var val = mapObj[key];
    if (val === undefined) continue;
    var valStr = typeof val === 'object' ? JSON.stringify(val) : String(val);

    var foundRow = -1;
    for (var r = 0; r < existingRows.length; r++) {
      if (String(existingRows[r][0]) === key) {
        foundRow = r + 2;
        break;
      }
    }

    if (foundRow > 1) {
      sheet.getRange(foundRow, 1, 1, 3).setValues([[key, valStr, nowIso]]);
    } else {
      sheet.appendRow([key, valStr, nowIso]);
      existingRows.push([key]);
    }
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
