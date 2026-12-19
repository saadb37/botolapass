function generateReference() {
  // 10-digit reference-like code
  const ref = String(Math.floor(1000000000 + Math.random() * 9000000000));
  const agencyCode = String(Math.floor(1000000000 + Math.random() * 9000000000));
  return { reference: ref, agencyCode };
}

module.exports = { generateReference };
