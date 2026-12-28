// Small custom form fields: tag pills and an optional date.
const { CMS, h, createClass } = window;
const list = (v) => (!v ? [] : v.toJS ? v.toJS() : Array.isArray(v) ? v : [String(v)]);

const measure = document.createElement('canvas').getContext('2d');
const textWidth = (text) => { measure.font = '500 14px -apple-system,BlinkMacSystemFont,sans-serif'; return Math.ceil(measure.measureText(text).width); };

const TagsControl = createClass({
  getInitialState() { return { draft: '', editing: -1, edit: '', known: [], open: false }; },
  componentDidMount() {
    Promise.all(['/data/posts.json', '/data/playgrounds.json'].map((u) => fetch(u, { cache: 'no-store' }).then((r) => r.json()).catch(() => [])))
      .then((all) => this.setState({ known: [...new Set(all.flat().flatMap((x) => x.tags || []))].sort() }));
  },
  set(tags) { this.props.onChange([...new Set(tags.map((t) => t.trim()).filter(Boolean))]); },
  add(text) {
    if (!text.trim()) return;
    this.set([...list(this.props.value), ...text.split(',')]);
    this.setState({ draft: '' });
  },
  finishEdit(keep) {
    const { editing, edit } = this.state;
    if (editing < 0) return;
    const tags = list(this.props.value);
    if (keep) tags[editing] = edit;
    this.setState({ editing: -1 });
    if (keep) this.set(tags);
  },
  render() {
    const tags = list(this.props.value);
    const { draft, editing, edit, known, open } = this.state;
    const unused = known.filter((t) => !tags.includes(t) && t.toLowerCase().includes(draft.trim().toLowerCase()));
    const pills = tags.map((tag, i) => (editing === i
      ? h('input', {
        key: `edit-${i}`, className: 'pill-input', autoFocus: true, value: edit, style: { width: `${textWidth(edit) + 48}px` },
        onChange: (e) => this.setState({ edit: e.target.value }),
        onBlur: () => this.finishEdit(true),
        onKeyDown: (e) => {
          if (e.key === 'Enter') { e.preventDefault(); this.finishEdit(true); }
          if (e.key === 'Escape') this.finishEdit(false);
        },
      })
      : h('span', { key: tag, className: 'pill' },
        h('button', { type: 'button', className: 'pill-name', title: 'Click to rename', onClick: () => this.setState({ editing: i, edit: tag }) }, tag),
        h('button', { type: 'button', className: 'pill-x', 'aria-label': `Remove ${tag}`, onClick: () => this.set(tags.filter((_, j) => j !== i)) }, '×'))));
    return h('div', { className: this.props.classNameWrapper }, h('div', { className: 'pills' },
      ...pills,
      h('input', {
        id: this.props.forID, className: 'pill-new', autoComplete: 'off', value: draft, placeholder: 'Add a tag…',
        onFocus: () => { this.setState({ open: true }); this.props.setActiveStyle(); },
        onBlur: () => { this.add(draft); this.setState({ open: false }); this.props.setInactiveStyle(); },
        onChange: (e) => (e.target.value.includes(',') ? this.add(e.target.value) : this.setState({ draft: e.target.value })),
        onKeyDown: (e) => {
          // an existing tag typed in another case keeps its usual spelling
          if (e.key === 'Enter') { e.preventDefault(); this.add(known.find((t) => t.toLowerCase() === draft.trim().toLowerCase()) || draft); }
          if (e.key === 'Escape') this.setState({ open: false });
          if (e.key === 'Backspace' && !draft && tags.length) this.set(tags.slice(0, -1));
        },
      }),
    ), open && unused.length ? h('div', { className: 'pill-more' },
      h('span', null, 'Your other tags'),
      // mousedown is cancelled so the box keeps focus while you pick
      unused.map((t) => h('button', { type: 'button', key: t, onMouseDown: (e) => e.preventDefault(), onClick: () => this.add(t) }, `+ ${t}`))) : null);
  },
});

// Only changes the saved value when you pick or clear a date.
const DateControl = createClass({
  render() {
    const value = String(this.props.value || '');
    const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD in local time
    return h('div', { className: this.props.classNameWrapper }, h('div', { className: 'optdate' },
      h('input', { id: this.props.forID, type: 'date', className: 'ui-input', value: value.slice(0, 10), onChange: (e) => this.props.onChange(e.target.value), onFocus: this.props.setActiveStyle, onBlur: this.props.setInactiveStyle }),
      h('button', { type: 'button', className: 'ui-btn', onClick: () => this.props.onChange(today) }, 'Today'),
      value ? h('button', { type: 'button', className: 'ui-btn', onClick: () => this.props.onChange('') }, 'Clear') : null));
  },
});

CMS.registerWidget('tags', TagsControl);
CMS.registerWidget('optdate', DateControl);
