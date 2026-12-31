"""Add the Provide details and Policy details fields to the application form."""
from pathlib import Path

p = Path('src/App.jsx')
s = p.read_text(encoding='utf-8')

pairs = [
    (
        "    sumInsured: '',\n    tonnage: 5,",
        "    sumInsured: '',\n    policyStatus: '',\n    policyDetails: '',\n    tonnage: 5,",
    ),
    (
        "      sumInsured: isComprehensive ? form.sumInsured : null,\n      insurer: selectedQuote.insurerName,",
        "      sumInsured: isComprehensive ? form.sumInsured : null,\n      policyStatus: form.policyStatus,\n      policyDetails: form.policyStatus === 'Existing policy' ? form.policyDetails : '',\n      insurer: selectedQuote.insurerName,",
    ),
    (
        "placeholder={isComprehensive ? 'e.g. 1,000,000' : 'Not required for this cover'} />\n                </Field>\n              </div>",
        "placeholder={isComprehensive ? 'e.g. 1,000,000' : 'Not required for this cover'} />\n                </Field>\n                <Field label=\"Provide details\" htmlFor=\"policyStatus\" required help=\"Say if the vehicle has an existing policy or needs a new policy.\">\n                  <select id=\"policyStatus\" name=\"Policy_Status\" value={form.policyStatus} onChange={(event) => updateField('policyStatus', event.target.value)} required>\n                    <option value=\"\">-- Select existing or new policy --</option>\n                    <option value=\"Existing policy\">Existing policy</option>\n                    <option value=\"New policy\">New policy</option>\n                  </select>\n                </Field>\n                {form.policyStatus === 'Existing policy' && (\n                  <Field label=\"Policy details\" htmlFor=\"policyDetails\" required help=\"Write the current insurer and policy number.\">\n                    <input id=\"policyDetails\" name=\"Policy_Details\" value={form.policyDetails} onChange={(event) => updateField('policyDetails', event.target.value)} required placeholder=\"e.g. Current insurer and policy number\" />\n                  </Field>\n                )}\n              </div>",
    ),
]

for old, new in pairs:
    assert s.count(old) == 1, 'target not found once: ' + old[:60]
    s = s.replace(old, new)

p.write_text(s, encoding='utf-8')
print('App.jsx patched')
