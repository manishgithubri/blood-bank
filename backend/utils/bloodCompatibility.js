/**
 * Blood Group Compatibility Logic
 * 
 * Rules for Recipient Blood Groups (Who can donate to this recipient):
 * O-  -> O-
 * O+  -> O-, O+
 * A-  -> A-, O-
 * A+  -> A+, A-, O+, O-
 * B-  -> B-, O-
 * B+  -> B+, B-, O+, O-
 * AB- -> AB-, A-, B-, O-
 * AB+ -> All compatible groups (AB+, AB-, A+, A-, B+, B-, O+, O-)
 * 
 * NOTICE:
 * This software system provides recommendations based on standard red blood cell (RBC)
 * compatibility matrices for informational purposes only. Actual blood transfusion compatibility
 * must be verified and confirmed through laboratory cross-matching by qualified medical professionals.
 */

const ALL_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// For a recipient needing blood, which donor blood groups are compatible
const RECIPIENT_COMPATIBILITY_MAP = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
};

// For a donor giving blood, which recipient blood groups can receive it
const DONOR_COMPATIBILITY_MAP = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal donor
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'], // Universal recipient for receiving, donates only to AB+
};

/**
 * Returns list of donor blood groups compatible with the given recipient blood group
 */
const getCompatibleDonorGroups = (recipientGroup) => {
  if (!recipientGroup) return ALL_BLOOD_GROUPS;
  const normalized = recipientGroup.trim().toUpperCase();
  return RECIPIENT_COMPATIBILITY_MAP[normalized] || [normalized];
};

/**
 * Returns list of recipient blood groups that can receive from this donor
 */
const getCompatibleRecipientGroups = (donorGroup) => {
  if (!donorGroup) return ALL_BLOOD_GROUPS;
  const normalized = donorGroup.trim().toUpperCase();
  return DONOR_COMPATIBILITY_MAP[normalized] || [normalized];
};

/**
 * Checks if a specific donor group can donate to a specific recipient group
 */
const isCompatible = (donorGroup, recipientGroup) => {
  if (!donorGroup || !recipientGroup) return false;
  const compatibleDonors = getCompatibleDonorGroups(recipientGroup);
  return compatibleDonors.includes(donorGroup.trim().toUpperCase());
};

const MEDICAL_DISCLAIMER =
  'Medical Notice: Compatibility matches are computer-generated recommendations based on standard ABO/Rh antigens. Actual clinical transfusion suitability must always be confirmed through laboratory testing and cross-matching by qualified medical professionals.';

module.exports = {
  ALL_BLOOD_GROUPS,
  RECIPIENT_COMPATIBILITY_MAP,
  DONOR_COMPATIBILITY_MAP,
  getCompatibleDonorGroups,
  getCompatibleRecipientGroups,
  isCompatible,
  MEDICAL_DISCLAIMER,
};
