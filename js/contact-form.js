// Contact form: sends the enquiry to info@renting.si through Web3Forms
// (https://web3forms.com, access key in the form's hidden "access_key" field)
// and shows the result on the page. Without JavaScript the form posts to
// Web3Forms directly and their thank-you page is shown instead.
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = form.querySelector('.contact-form-status');
  var button = form.querySelector('button[type="submit"]');

  function text(key) {
    var dict = window.TRANSLATIONS && window.TRANSLATIONS[document.documentElement.lang];
    return (dict && dict[key]) || '';
  }
  function show(kind, key) {
    status.hidden = false;
    status.className = 'contact-form-status' + (kind ? ' is-' + kind : '');
    status.textContent = text(key);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    if (data.get('botcheck')) return; // hidden field ticked: a bot, not a person
    data.delete('botcheck');
    var name = String(data.get('name') || '').trim();
    var company = String(data.get('company') || '').trim();
    data.set('subject', 'Povpraševanje s spletne strani — ' + name + (company ? ' (' + company + ')' : ''));

    button.disabled = true;
    show('', 'contact.form.sending');
    fetch(form.action, {
      method: 'POST',
      // A plain form post (no custom Content-Type) needs no CORS preflight.
      headers: { 'Accept': 'application/json' },
      body: data
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (json) {
          if (!response.ok || json.success === false) throw new Error(json.message || response.status);
        });
      })
      .then(function () {
        form.reset();
        show('success', 'contact.form.success');
      })
      .catch(function () {
        show('error', 'contact.form.error');
      })
      .then(function () { button.disabled = false; });
  });
});
