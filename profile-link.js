// Shared by the editor, the standalone journey and account snapshots.
function linkedInProfile(value) {
  if (typeof value !== 'string') return '';
  const match = value.trim().match(/^(?:https?:\/\/)?(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\/([\p{L}\p{N}_-]{1,100})\/?(?:[?#]\S*)?$/iu);
  return match ? 'https://www.linkedin.com/in/' + match[1] : '';
}
if (typeof module !== 'undefined') module.exports = linkedInProfile;
