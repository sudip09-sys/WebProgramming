(() => {
  'use strict';

  const h = React.createElement;
  const { useEffect, useRef, useState } = React;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const tasks = [
    ['counter', 'Live Character Counter'],
    ['contact', 'Contact Form'],
    ['skills', 'Skills Checklist'],
    ['feedback', 'Course Feedback'],
    ['registration', 'Multi-Step Registration'],
    ['profile', 'Student Profile Editor'],
  ];

  function useFields(initial) {
    const [values, setValues] = useState(initial);
    function change({ target }) {
      const { name, type, checked, value } = target;
      setValues(previous => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    }
    return [values, change, () => setValues(initial), setValues];
  }

  function Field({ label, name, value, onChange, error, type = 'text', options, ...attributes }) {
    const tag = options ? 'select' : type === 'textarea' ? 'textarea' : 'input';
    const id = React.useId();
    return h('div', { className: 'field' },
      h('label', { htmlFor: id }, label),
      h(tag, {
        ...attributes, id, name, value, onChange,
        ...(tag === 'input' ? { type } : {}),
        'aria-invalid': Boolean(error), 'aria-describedby': error ? id + '-error' : undefined,
      }, options?.map(([key, text]) => h('option', { key, value: key }, text))),
      error && h('small', { id: id + '-error', className: 'error', role: 'alert' }, error));
  }

  function Group({ title, options, selected, onSelect, type = 'checkbox', name }) {
    return h('fieldset', null, h('legend', null, title),
      h('div', { className: 'choices' }, options.map(option =>
        h('label', { key: option },
          h('input', { type, name, checked: selected.includes(option), onChange: () => onSelect(option) }),
          option))));
  }

  function toggle(list, item) {
    return list.includes(item) ? list.filter(value => value !== item) : [...list, item];
  }

  function Status({ children }) {
    return h('p', { className: 'status', role: 'status' }, children);
  }

  function Counter() {
    const [value, setValue] = useState('');
    return h(React.Fragment, null,
      h(Field, { label: 'Text to count', name: 'text', type: 'textarea', value, maxLength: 200,
        onChange: event => setValue(event.target.value) }),
      h('progress', { max: 200, value: value.length, 'aria-label': 'Character limit' }),
      h(Status, null, value.length + ' / 200' + (value.length === 200 ? ' · Limit reached' : '')),
      h('button', { type: 'button', onClick: () => setValue(''), disabled: !value }, 'Clear text'));
  }

  function Contact() {
    const [values, change, reset] = useFields({ name: '', email: '', message: '' });
    const [errors, setErrors] = useState({});
    const [sent, setSent] = useState('');
    function submit(event) {
      event.preventDefault();
      const next = {};
      if (!values.name.trim()) next.name = 'Enter your name.';
      if (!emailPattern.test(values.email.trim())) next.email = 'Enter a valid email address.';
      if (!values.message.trim()) next.message = 'Enter a message.';
      setErrors(next);
      setSent('');
      if (Object.keys(next).length) return;
      setSent(values.name.trim());
      reset();
    }
    return h('form', { noValidate: true, onSubmit: submit },
      ...[['name', 'Name'], ['email', 'Email', 'email'], ['message', 'Message', 'textarea']]
        .map(([name, label, type]) => h(Field, { key: name, name, label, type, value: values[name], onChange: change, error: errors[name], required: true })),
      h('button', null, 'Send practice message'),
      sent && h(Status, null, 'Thanks, ' + sent + '! Your practice message was accepted.'));
  }

  function Skills({ selected, setSelected }) {
    return h(React.Fragment, null,
      h(Group, { title: 'Pick your skills', options: ['HTML', 'CSS', 'JavaScript', 'React', 'Python', 'Git'],
        selected, onSelect: item => setSelected(previous => toggle(previous, item)) }),
      h(Status, null, selected.length + ' of 6 selected'),
      selected.length > 3 && h('p', { className: 'error', role: 'alert' }, 'You selected more than three skills.'));
  }

  function Feedback() {
    const [values, change, reset] = useFields({ name: '', id: '', comments: '' });
    const [rating, setRating] = useState('');
    const [topics, setTopics] = useState([]);
    const [errors, setErrors] = useState({});
    const [sent, setSent] = useState('');
    function submit(event) {
      event.preventDefault();
      const next = {};
      if (!values.name.trim()) next.name = 'Enter your name.';
      if (!/^\d{8}$/.test(values.id)) next.id = 'Enter exactly 8 digits.';
      if (!rating) next.rating = 'Choose a rating.';
      setErrors(next);
      setSent('');
      if (Object.keys(next).length) return;
      setSent(values.name.trim());
      setRating('');
      setTopics([]);
      reset();
    }
    return h('form', { noValidate: true, onSubmit: submit },
      h(Field, { name: 'name', label: 'Student name', value: values.name, onChange: change, error: errors.name, required: true }),
      h(Field, { name: 'id', label: 'Student ID (8 digits)', value: values.id, onChange: change, error: errors.id, inputMode: 'numeric', required: true }),
      h(Group, { title: 'Rating', options: ['5 stars', '4 stars', '3 stars'], type: 'radio',
        name: 'rating', selected: [rating], onSelect: setRating }),
      errors.rating && h('p', { className: 'error', role: 'alert' }, errors.rating),
      h(Group, { title: 'Topics covered well (optional)', options: ['HTML', 'CSS', 'JavaScript', 'Git', 'React'],
        selected: topics, onSelect: item => setTopics(previous => toggle(previous, item)) }),
      h(Field, { name: 'comments', label: 'Comments (optional)', type: 'textarea', value: values.comments, onChange: change, maxLength: 300 }),
      h(Status, null, values.comments.length + ' / 300'),
      h('button', { disabled: !values.name.trim() || !values.id || !rating }, 'Submit practice feedback'),
      sent && h(Status, null, 'Thank you, ' + sent + '! Your practice feedback was accepted.'));
  }

  const registrationFields = [
    [['name', 'Name'], ['email', 'Email', 'email']],
    [['username', 'Username'], ['password', 'Practice password', 'password'], ['confirm', 'Confirm practice password', 'password']],
  ];

  const registrationStages = ['Identity', 'Account', 'Access'];

  function CampusPass({ values, complete }) {
    const initials = values.name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
      .map(word => Array.from(word)[0].toUpperCase()).join('');
    return h('aside', { className: 'campus-pass', 'data-role': values.role, 'aria-label': 'Campus pass preview' },
      h('div', { className: 'pass-header' },
        h('span', null, 'SUDIP LAB / CAMPUS PASS'),
        h('span', { className: 'pass-status' }, complete ? 'ISSUED' : 'PREVIEW')),
      h('div', { className: 'pass-identity' },
        h('span', { className: 'pass-monogram', 'aria-hidden': true }, initials || '—'),
        h('div', null, h('strong', null, values.name.trim() || 'Your name'),
          h('p', null, values.username ? '@' + values.username : 'Username pending'))),
      h('dl', null,
        h('div', null, h('dt', null, 'Access role'), h('dd', null, values.role)),
        h('div', null, h('dt', null, 'Newsletter'), h('dd', null, values.subscribe ? 'Subscribed' : 'Off'))));
  }

  function Registration({ onOpenProfile, demo }) {
    const [values, change, reset] = useFields(demo
      ? { name: 'Mina Park', email: 'mina@example.com', username: 'minapark', password: 'Practice123', confirm: 'Practice12', role: 'Student', subscribe: true }
      : { name: '', email: '', username: '', password: '', confirm: '', role: 'Student', subscribe: false });
    const [step, setStep] = useState(0);
    const [touched, setTouched] = useState(demo ? { confirm: true } : {});
    const [done, setDone] = useState(false);
    const errors = {
      name: values.name.trim().length < 2 ? 'Enter at least 2 characters.' : '',
      email: !emailPattern.test(values.email.trim()) ? 'Enter a valid email address.' : '',
      username: !/^\S{3,}$/.test(values.username) ? 'Use at least 3 characters with no spaces.' : '',
      password: values.password.length < 8 ? 'Use at least 8 characters.' : '',
      confirm: !values.confirm || values.confirm !== values.password ? 'Passwords must match.' : '',
    };
    const current = registrationFields[step] || [];
    const valid = current.every(([name]) => !errors[name]);
    function submit(event) {
      event.preventDefault();
      if (step < 2) {
        if (valid) setStep(step + 1);
        return;
      }
      if (Object.values(errors).some(Boolean)) return;
      const { name, email, username, role, subscribe } = values;
      console.log('Practice registration', { name, email, username, role, subscribe });
      setDone(true);
    }
    if (done) return h('div', { className: 'registration-layout' },
      h('div', null,
        h(Status, null, 'Practice registration complete.'),
        h('p', null, 'Open the profile editor and choose whether to use your registered name.'),
        h('button', { type: 'button', onClick: () => onOpenProfile(values.name.trim()) }, 'Continue to profile'),
        h('button', { onClick: () => { reset(); setStep(0); setTouched({}); setDone(false); } }, 'Start again')),
      h(CampusPass, { values, complete: true }));
    return h('div', { className: 'registration-layout' },
      h('form', { noValidate: true, onSubmit: submit },
      demo && h('p', { className: 'studio-note' }, step === 1
        ? 'Demo check: confirm the practice password by entering Practice123.'
        : 'Sample data is prefilled. Step 2 contains a validation error to fix.'),
      h('ol', { className: 'registration-stages', 'aria-label': 'Registration steps' },
        registrationStages.map((label, index) => h('li', {
          key: label, 'aria-current': step === index ? 'step' : undefined,
          'data-complete': index < step,
        }, h('span', { 'aria-hidden': true }, index < step ? '✓' : '0' + (index + 1)), ' ', label))),
      h('p', { className: 'registration-step' }, 'Step ' + (step + 1) + ' of 3'),
      ...current.map(([name, label, type]) => h(Field, { key: name, name, label, type, value: values[name], onChange: change,
        onBlur: () => setTouched(previous => ({ ...previous, [name]: true })), error: touched[name] ? errors[name] : '', required: true })),
      step === 2 && h(React.Fragment, null,
        h(Group, { title: 'Role', options: ['Student', 'TA', 'Instructor'], name: 'role',
          type: 'radio', selected: [values.role], onSelect: value => change({ target: { name: 'role', value } }) }),
        h('label', null, h('input', { name: 'subscribe', type: 'checkbox', checked: values.subscribe, onChange: change }), 'Subscribe to the newsletter'),
        h('div', { className: 'preview' }, h('h3', null, 'Review'),
          ...[['Name', values.name], ['Email', values.email], ['Username', values.username], ['Password', '•'.repeat(values.password.length)], ['Role', values.role], ['Newsletter', values.subscribe ? 'Yes' : 'No']]
            .map(([label, value]) => h('p', { key: label }, h('strong', null, label + ' · '), value)))),
      h('div', { className: 'actions' },
        step > 0 && h('button', { type: 'button', className: 'secondary', onClick: () => setStep(step - 1) }, 'Previous'),
        h('button', { type: 'submit', disabled: !valid }, step < 2 ? 'Next' : 'Issue practice pass'))),
      h(CampusPass, { values }));
  }

  const majors = ['Computer Engineering', 'Software', 'Artificial Intelligence', 'Design'];
  function Profile({ registeredName, selectedSkills, demo, onSaved }) {
    const [values, change, , setValues] = useFields(demo
      ? { name: '', id: '202600123', major: 'Computer Engineering', year: '1', bio: 'I build small React projects and enjoy editing videos.' }
      : { name: '', id: '', major: '', year: '', bio: '' });
    const [photo, setPhoto] = useState(null);
    const [photoUrl, setPhotoUrl] = useState('');
    const [errors, setErrors] = useState({});
    const [saved, setSaved] = useState(null);
    const [draftSkill, setDraftSkill] = useState('');
    const [skills, setSkills] = useState([]);
    const fileInput = useRef(null);
    useEffect(() => {
      if (!photo) { setPhotoUrl(''); return; }
      const url = URL.createObjectURL(photo);
      setPhotoUrl(url);
      return () => URL.revokeObjectURL(url);
    }, [photo]);
    useEffect(() => {
      if (saved) return () => URL.revokeObjectURL(saved.url);
    }, [saved]);
    function importSkills() {
      setSkills(previous => {
        const existing = new Set(previous.map(skill => skill.toLowerCase()));
        return [...previous, ...selectedSkills.filter(skill => !existing.has(skill.toLowerCase()))];
      });
    }
    function addSkill() {
      const skill = draftSkill.trim();
      if (skill && !skills.some(value => value.toLowerCase() === skill.toLowerCase())) {
        setSkills([...skills, skill]);
      }
      setDraftSkill('');
    }
    const rules = [
      ['name', 'Name', Boolean(values.name.trim()), 'Enter your name.'],
      ['id', '10-digit student ID', /^\d{10}$/.test(values.id), 'Enter exactly 10 digits.'],
      ['major', 'Major', majors.includes(values.major), 'Choose your major.'],
      ['year', 'Year', ['1', '2', '3', '4'].includes(values.year), 'Choose your year.'],
      ['bio', 'Bio under 200 characters', Boolean(values.bio.trim()) && values.bio.length < 200, 'Enter a bio between 1 and 199 characters.'],
      ['photo', 'Profile photo', Boolean(photo), 'Choose an image file.'],
    ];
    const ready = rules.filter(rule => rule[2]).length;
    const [showSaved, setShowSaved] = useState(false);
    const preview = showSaved && saved ? saved : { ...values, skills, url: photoUrl };
    function submit(event) {
      event.preventDefault();
      const next = Object.fromEntries(rules.filter(rule => !rule[2]).map(([key, , , message]) => [key, message]));
      setErrors(next);
      if (Object.keys(next).length) {
        const form = event.currentTarget;
        requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());
        return;
      }
      setSaved({ ...values, skills: [...skills], url: URL.createObjectURL(photo) });
      setShowSaved(true);
      onSaved();
    }
    function downloadCard() {
      const escape = value => String(value).replace(/[&<>]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character]);
      const lines = [saved.name, saved.major + ' · Year ' + saved.year, saved.bio, saved.skills.join(' · ')]
        .flatMap(line => line.match(/.{1,47}/gu) || []);
      const height = 110 + lines.length * 27;
      const labels = lines.map((line, index) => '<text x="32" y="' + (88 + index * 27) + '">' + escape(line) + '</text>').join('');
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="660" height="' + height + '" viewBox="0 0 660 ' + height + '"><rect width="660" height="' + height + '" rx="24" fill="#171219"/><rect x="32" y="28" width="44" height="4" fill="#ff617a"/><text x="88" y="36" fill="#ff9cae" font-family="sans-serif" font-size="14">SUDIP LAB · STUDENT PROFILE</text><g fill="#ffffff" font-family="sans-serif" font-size="19">' + labels + '</g></svg>';
      const link = document.createElement('a');
      link.download = 'week13-student-profile.svg';
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      link.click();
    }
    return h('div', { className: 'profile-grid' },
      h('form', { noValidate: true, onSubmit: submit },
        demo && h('p', { className: 'studio-note' }, 'Demo check: the sample ID has 9 digits. Use 2026001234, then add a practice photo.'),
        registeredName && h('div', { className: 'preview' },
          h('h3', null, 'Campus pass'),
          h('p', null, 'Registered as ' + registeredName),
          h('button', { type: 'button', className: 'secondary', disabled: values.name === registeredName,
            onClick: () => setValues(previous => ({ ...previous, name: registeredName })) }, 'Use registered name')),
        ...[['name', 'Name', {}], ['id', 'Student ID (10 digits)', { inputMode: 'numeric' }],
          ['major', 'Major', { options: [['', 'Choose a major'], ...majors.map(major => [major, major])] }],
        ].map(([name, label, extra]) => h(Field, { key: name, name, label, ...extra, value: values[name], onChange: change, error: errors[name], required: true })),
        h(Group, { title: 'Year', options: ['1', '2', '3', '4'], name: 'year', type: 'radio',
          selected: [values.year], onSelect: value => change({ target: { name: 'year', value } }) }),
        errors.year && h('p', { className: 'error', role: 'alert' }, errors.year),
        h(Field, { name: 'bio', label: 'Bio (under 200 characters)', type: 'textarea', value: values.bio, onChange: change, error: errors.bio, maxLength: 199, required: true }),
        h(Status, null, values.bio.length + ' / 200'),
        h('div', { className: 'field' },
          h('label', { htmlFor: 'profile-photo' }, 'Profile photo'),
          h('input', { id: 'profile-photo', type: 'file', accept: 'image/*', ref: fileInput, required: true,
            'aria-invalid': Boolean(errors.photo), 'aria-describedby': errors.photo ? 'photo-error' : undefined,
            onChange: () => { const file = fileInput.current.files[0]; setPhoto(file?.type.startsWith('image/') ? file : null); } }),
          errors.photo && h('small', { className: 'error', id: 'photo-error', role: 'alert' }, errors.photo),
          photoUrl && h('img', { className: 'avatar', src: photoUrl, alt: 'Selected profile photo' })),
        h(Field, { label: 'Skill tag (optional)', name: 'skill', value: draftSkill, maxLength: 30,
          onChange: event => setDraftSkill(event.target.value),
          onKeyDown: event => { if (event.key === 'Enter') { event.preventDefault(); addSkill(); } } }),
        h('button', { type: 'button', className: 'secondary', onClick: addSkill }, 'Add skill'),
        h('button', { type: 'button', className: 'secondary', onClick: importSkills,
          disabled: !selectedSkills.some(skill => !skills.some(item => item.toLowerCase() === skill.toLowerCase())) },
          'Import checklist skills (' + selectedSkills.length + ')'),
        h('div', { className: 'tags' }, skills.map(skill => h('button', {
          key: skill, type: 'button', 'aria-label': 'Remove ' + skill, className: 'secondary',
          onClick: () => setSkills(skills.filter(item => item !== skill)),
        }, skill + ' ×'))),
        h('button', null, 'Save profile')),
      h('aside', { className: 'profile-studio', 'aria-label': 'Profile Preview' },
        h('div', { className: 'profile-card-shell' },
          h('div', { className: 'profile-card-top' },
            h('p', { className: 'week' }, 'STUDENT PROFILE'),
            h('span', null, showSaved && saved ? 'Saved' : 'Live draft')),
          preview.url ? h('img', { className: 'avatar', src: preview.url, alt: 'Profile photo' }) :
            h('div', { className: 'profile-monogram', 'aria-hidden': true }, Array.from(preview.name.trim())[0]?.toUpperCase() || '—'),
          h('h3', null, preview.name || 'Your name'),
          h('p', null, [preview.major, preview.year && 'Year ' + preview.year].filter(Boolean).join(' · ') || 'Major and year'),
          preview.id && h('p', null, 'ID ' + preview.id),
          h('p', { className: 'bio' }, preview.bio || 'Your bio appears here as you type.'),
          h('div', { className: 'profile-chip-list' }, preview.skills.map(skill => h('span', { key: skill }, skill)))),
        saved && h('div', { className: 'actions' },
          h('button', { type: 'button', className: 'secondary', onClick: () => setShowSaved(previous => !previous) },
            showSaved ? 'View live draft' : 'View saved card'),
          h('button', { type: 'button', onClick: downloadCard }, 'Download saved card'),
          h('small', null, 'The download leaves out your student ID and photo.')),
        h('div', { className: 'profile-checks' },
          h('h3', null, 'Ready to save?'),
          h(Status, null, ready + ' of ' + rules.length + ' requirements met'),
          h('progress', { max: rules.length, value: ready, 'aria-label': 'Profile requirements met' }),
          h('ul', null, rules.map(([key, label, valid]) =>
            h('li', { key, 'data-ready': valid }, (valid ? '✓ ' : '○ ') + label))))));

  }

  const components = [Counter, Contact, Skills, Feedback, Registration, Profile];
  function activeExercise() {
    const id = location.hash.slice(1);
    return tasks.some(([key]) => key === id) ? id : tasks[0][0];
  }

  function Lab() {
    const [active, setActive] = useState(activeExercise);
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [registeredName, setRegisteredName] = useState('');
    const [demoRun, setDemoRun] = useState(0);
    const [demoMode, setDemoMode] = useState(false);
    const [profileSaved, setProfileSaved] = useState(false);
    function openExercise(id) {
      setActive(id);
      location.hash = id;
      requestAnimationFrame(() => document.getElementById(id + '-title')?.focus());
    }
    function startDemo() {
      setDemoMode(true);
      setDemoRun(previous => previous + 1);
      setRegisteredName('');
      setProfileSaved(false);
      setSelectedSkills(['React', 'Git']);
      openExercise('registration');
    }
    function openProfile(name) {
      setRegisteredName(name);
      openExercise('profile');
    }
    const exerciseProps = {
      skills: { selected: selectedSkills, setSelected: setSelectedSkills },
      registration: { onOpenProfile: openProfile, demo: demoMode },
      profile: { registeredName, selectedSkills, demo: demoMode, onSaved: () => setProfileSaved(true) },
    };
    useEffect(() => {
      const sync = () => setActive(activeExercise());
      window.addEventListener('hashchange', sync);
      return () => window.removeEventListener('hashchange', sync);
    }, []);

    return h(React.Fragment, null,
      h('section', { className: 'checkin-hero', 'aria-labelledby': 'checkin-title' },
        h('div', null,
          h('p', { className: 'week' }, 'WEEK 13 / REACT FORMS'),
          h('h1', { id: 'checkin-title' }, 'Campus ', h('span', null, 'Check-in')),
          h('p', null, 'Register, issue a campus pass, and build a student profile.'),
          h('div', { className: 'actions' },
            h('button', { type: 'button', onClick: startDemo,
              title: 'Starts a fresh registration and profile draft' }, demoMode ? 'Restart demo' : 'Try with demo data'),
            demoMode && h('button', { type: 'button', className: 'secondary', onClick: () => {
              setDemoMode(false); setDemoRun(previous => previous + 1); setRegisteredName('');
              setProfileSaved(false); setSelectedSkills([]); openExercise('registration');
            } }, 'Exit demo'),
            h('button', { type: 'button', className: 'secondary', onClick: () => openExercise('registration') }, 'Open registration'))),
        h('div', { className: 'checkin-status' },
          h('h2', null, 'Check-in status'),
          h('ol', null,
            h('li', null, 'Registration handoff', h('strong', { 'data-done': !!registeredName }, registeredName ? 'Ready' : 'Pending')),
            h('li', null, 'Skills available', h('strong', { 'data-done': selectedSkills.length > 0 }, String(selectedSkills.length))),
            h('li', null, 'Profile snapshot', h('strong', { 'data-done': profileSaved }, profileSaved ? 'Saved' : 'Pending'))))),
      h('div', { className: 'lab-layout' },
      h('nav', { className: 'lab-nav', 'aria-label': 'Exercises' },
        [['Practice', tasks.slice(0, 3)], ['Challenges', tasks.slice(3, 5)], ['Homework', tasks.slice(5)]]
          .map(([title, exercises]) => h('div', { className: 'exercise-group', key: title },
            h('h2', null, title),
            h('ul', null, exercises.map(([id, label]) =>
              h('li', { key: id }, h('a', { href: '#' + id, 'aria-current': id === active ? 'location' : undefined }, label))))))),
      h('div', { className: 'exercise-workspace' }, tasks.map(([id, label], index) =>
        h('section', { key: id, id, hidden: id !== active, className: 'card', 'aria-labelledby': id + '-title' },
          h('h2', { id: id + '-title', tabIndex: -1 }, label),
          h(components[index], { ...exerciseProps[id], key: id === 'profile' || id === 'registration' ? demoRun : id }))))));
  }

  function HomepagePicker() {
    const [chosen, setChosen] = useState(tasks[5][0]);
    return h('p', null,
      h('label', null, 'Jump to a React exercise ', h('select', { value: chosen, onChange: event => setChosen(event.target.value) },
        tasks.map(([id, label]) => h('option', { key: id, value: id }, label)))),
      ' ', h('a', { href: 'week13/#' + chosen }, 'Open exercise ↗'));
  }

  const lab = document.getElementById('week13-lab');
  const picker = document.getElementById('week13-picker');
  if (lab) {
    ReactDOM.createRoot(lab).render(h(Lab));
    if (location.hash) {
      const observer = new MutationObserver(() => {
        const section = document.getElementById(location.hash.slice(1));
        if (section && !section.hidden) { section.scrollIntoView({ block: 'nearest' }); observer.disconnect(); }
      });
      observer.observe(lab, { childList: true, subtree: true });
    }
  }
  if (picker) ReactDOM.createRoot(picker).render(h(HomepagePicker));
})();
