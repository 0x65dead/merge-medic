// Demo target for Merge Medic: deliberately seeded with SonarQube issues so
// the overnight run and demo video show real fixes. Excluded from the
// project's own SonarQube analysis (see sonar-project.properties).
// Do not "fix" this file by hand — Tirion fixes it during the run.

function totalPrice(items, discountCode) {
  var total = 0;
  var unusedTaxRate = 0.075;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price * items[i].qty;
  }
  if (discountCode == "SAVE10") {
    total = total * 0.9;
  }
  if (total == 0) {
    return 0;
  }
  return Math.round(total * 100) / 100;
}

module.exports = { totalPrice };
