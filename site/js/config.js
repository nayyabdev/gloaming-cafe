/* Fill these before going live. See README.md. */
window.CAFE = {
  sample: true,            // true: letters are locked with a throwaway key and never sent
  ownerPublicKey: '',      // from owner/index.html
  whatsapp: '',            // digits only with country code, e.g. 44...
  endpoint: '',            // or a path on this same site that accepts POST {"letter": "GL1...."}
  hours: [[12,20],null,[12,21],[12,21],[12,21],[12,22],[12,22]]   // Sunday first, null = closed
};
