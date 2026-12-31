const COOKIE_KEYS = {
  CART_DATA: 'cart-data',
};

// Defines each admin page — key matches GROUP_PAGES keys
const ADMIN_PAGE_CONFIG = {
  events: {text: 'Update Events', path: 'events'},
  emailSubscribers: {text: 'Email Subscribers List', path: 'email-subscribers'},
  sermons: {text: 'Sermons Update', path: 'sermons'},
  meditations: {text: 'Meditations Update', path: 'meditations'},
  verses: {text: 'Verses Update', path: 'verses'},
  sundaySchool: {text: 'Sunday School Registration', path: 'sunday-school'},
  sundaySchoolCheckIn: {
    text: 'Sunday School Check In/Out',
    path: 'sunday-school-checkin',
  },
  savedRegistrations: {
    text: 'Saved Registrations',
    path: 'saved-registrations',
  },
};

// Maps Firebase group names to the page keys they can access
const GROUP_PAGES = {
  admins: [
    'events',
    'emailSubscribers',
    'sermons',
    'meditations',
    'verses',
    'sundaySchool',
    'sundaySchoolCheckIn',
    'savedRegistrations',
  ],
  sundaySchoolAdmin: [
    'sundaySchool',
    'sundaySchoolCheckIn',
    'savedRegistrations',
  ],
  contentAdmin: ['sermons', 'meditations', 'verses'],
  emailSubscribersAccess: ['emailSubscribers'],
};

const dateConstants = {
  DATE_FNS_DISPLAY_DATE_FORMAT: 'M/d/yyyy',
  DATE_FNS_INTERNAL_DATE_FORMAT: 'yyyy-MM-dd',
  DISPLAY_DATE_FORMAT: 'M/D/YYYY',
  DISPLAY_TIME_FORMAT: 'M/D/YY h:mm a',
  INTERNAL_DATE_FORMAT: 'YYYY-MM-DD',
  INTERNAL_TIMESTAMP_FORMAT: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
  VALID_INPUT_DATE_FORMATS: ['M/D/YY', 'M/D/YYYY', 'M-D-YYYY', 'M-D-YY'],
};

const FEATURE_FLAGS = {
  ANNIVERSARY_STORE: 'ANNIVERSARY_STORE',
};

const constants = {
  ADMIN_PAGE_CONFIG,
  GROUP_PAGES,
  PASTOR_APPLICATION_START_DATE: '2026-02-01',
  PASTOR_APPLICATION_END_DATE: '2026-03-16',
  NBSP: '\u00a0',
  ...dateConstants,

  CC_LOGBOOK_REF_NAME: 'ccLogbook',
  CC_REGISTERED_CHILDREN_REF_NAME: 'ccRegisteredChildren',
  CC_REGISTERED_CHILD_ID_PROP: 'ccRegisteredId',
  CC_REGISTERED_VOLUNTEER_ID_PROP: 'ccRegisteredVolunteersId',
  CC_REGISTERED_VOLUNTEER_REF_NAME: 'ccRegisteredVolunteers',
  CC_REGISTRY_ACCESS_REF_NAME: 'user_groups/ccRegAccess',

  COOKIE_KEYS,

  FEATURE_FLAGS,

  FB_REF_EVENTS: 'dates',

  PREACHERS: {
    D_NELSON: 'Rev. Donnell Nelson',
    D_HICKMAN: 'Rev. Debra Hickman-Arnette',
    G_YEARGIN: 'Rev. Dr. Grady A Yeargin, Jr.',
    L_PIERCE: 'Minister Lori Pierce',
    M_HAMIEL: 'Minister Michelle Hamiel',
    MINISTERS: 'City Temple Ministers', // use when multiple ministers are in video
    P_YEARGIN: 'Minister Patricia Ann Yeargin',
    T_CURLEY: 'Rev. Tyra Curley',
    // Recurring Guests
    D_SUMMERS: 'Rev. Dr. Douglass Summers',
    D_WRIGHT: 'Rev. Donald Wright Jr',
    K_SLAYTON: 'Rev. Dr. Kevin A. Slayton, Sr.',
    R_HAMMOCK: 'Rev. Renee Hammock',
    S_THOMAS: 'Rev. Shawntay Thomas',
    W_BURGESS: 'Rev. Dr. William Burgess',
  },

  BIBLE_VERSIONS: {
    ESV: 'ESV',
    KJV: 'KJV',
    NKJV: 'NKJV',
    NIV: 'NIV',
    NRSV: 'NRSV',
    NLT: 'NLT',
    NRSVUE: 'NRSVUE',
    MSG: 'MSG',
  },

  BIBLE_VERSIONS_INFO: {
    ESV: {long: 'English Standard Version', short: 'ESV'},
    KJV: {long: 'King James Version', short: 'KJV'},
    NKJV: {long: 'New King James Version', short: 'NKJV'},
    NIV: {long: 'New International Version', short: 'NIV'},
    NRSV: {long: 'New Revised Standard Version', short: 'NRSV'},
    NLT: {long: 'New Living Translation', short: 'NLT'},
    NRSVUE: {
      long: 'New Revised Standard Version UPDATED EDITION',
      short: 'NRSVUE',
    },
    MSG: {long: 'The Message Bible', short: 'MSG'},
  },

  SLENDER_ARROW_LEFT: '‹',
  SLENDER_ARROW_RIGHT: '›',

  SORT_DIRECTION_ASCENDING: 'asc',
  SORT_DIRECTION_DESCENDING: 'des',

  SUBSCRIBED_EMAILS_REF_NAME: 'subscribedEmails',

  VIEWS: {
    CART: 'cart',
    QUANTITY_SELECT: 'quantitySelect',
    STORE_FRONT: 'storeFront',
  },

  VBS_LOGBOOK_REF_NAME: 'vbsLogbook',
  VBS_REGISTERED_CHILDREN_REF_NAME: 'vbsRegisteredChildren',
  VBS_REGISTERED_CHILD_ID_PROP: 'vbsRegisteredChildrenId',
  VBS_REGISTERED_STUDENT_ID_PROP: 'vbsRegisteredStudentId',
  VBS_REGISTERED_STUDENT_REF_NAME: 'vbsRegisteredStudents',
  VBS_REGISTERED_VOLUNTEER_ID_PROP: 'vbsRegisteredVolunteersId',
  VBS_REGISTERED_VOLUNTEER_REF_NAME: 'vbsRegisteredVolunteers',
  VBS_REGISTRY_ACCESS_REF_NAME: 'user_groups/vbsRegAccess',
};

export default constants;
