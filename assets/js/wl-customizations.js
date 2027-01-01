(function() {
  console.warn("wl-customizations.js: Module loaded and active!");

  function copyToClipboard(text, pillEl) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      const tooltip = document.createElement('span');
      tooltip.className = 'wl-copy-toast';
      tooltip.textContent = 'Copied Code!';
      document.body.appendChild(tooltip);
      
      const rect = pillEl.getBoundingClientRect();
      tooltip.style.left = `${rect.left + rect.width / 2}px`;
      tooltip.style.top = `${rect.top - 28}px`;

      setTimeout(() => {
        tooltip.classList.add('fade-out');
        setTimeout(() => tooltip.remove(), 300);
      }, 1000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  }

  document.addEventListener('copy', function(e) {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const anchorNode = selection.anchorNode;
    const focusNode = selection.focusNode;
    const CODE_SELECTOR = 'pre code.language-mathematica, pre code.language-wolfram, pre code.language-wl';
    const blockOf = (node) => node && (node.nodeType === 1 ? node : node.parentElement)?.closest(CODE_SELECTOR);
    const codeBlock = blockOf(anchorNode) || blockOf(focusNode);

    if (!codeBlock) return;

    try {
      const range = selection.getRangeAt(0).cloneRange();
      // A subscript or arrow is copied whole, even if the selection starts or ends inside it
      const formAround = (node) => {
        let form = null;
        for (let el = node.nodeType === 1 ? node : node.parentElement; el; el = el.parentElement) {
          if (el.classList.contains('wl-form')) form = el;
        }
        return form;
      };
      const first = formAround(range.startContainer);
      const last = formAround(range.endContainer);
      if (first) range.setStartBefore(first);
      if (last) range.setEndAfter(last);
      const fragment = range.cloneContents();
      fragment.querySelectorAll('.wl-form').forEach(form => {
        if (fragment.contains(form)) form.textContent = form.dataset.code;
      });

      const containers = fragment.querySelectorAll('.wl-color-container, .wl-entity-container, .wl-assoc-container');
      containers.forEach(container => {
        const pill = container.querySelector('.wl-entity-pill, .wl-color-swatch, .wl-assoc-pill');
        const textWrapper = container.querySelector('.wl-color-text, .wl-entity-text, .wl-assoc-text');
        if (pill) pill.remove();
        // An opened pill holds the same code twice (shown and hidden): keep one
        const shown = container.querySelector('.wl-assoc-content');
        if (shown && textWrapper) shown.remove();
        if (textWrapper) {
          textWrapper.style.display = 'inline';
        }
      });

      const orphanPills = fragment.querySelectorAll('.wl-entity-pill, .wl-color-swatch, .wl-assoc-pill');
      orphanPills.forEach(p => p.remove());

      const resultText = fragment.textContent;
      if (resultText && resultText.trim()) {
        e.clipboardData.setData('text/plain', resultText);
        e.preventDefault();
      }
    } catch (err) {
      console.error('Error handling selection copy: ', err);
    }
  });

  // Colours code one run of text at a time, leaving the swatches and chips between runs alone. Colouring a box
  // of thousands of chips as a whole (Prism's keep-markup) freezes the page for seconds.
  function colourTextNodes(root) {
    const grammar = window.Prism?.languages.wolfram;
    if (!grammar) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.parentElement?.closest('.wl-color-text, .wl-entity-text, .wl-assoc-text, .wl-assoc-pill, .wl-form')
        || !node.data.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    const template = document.createElement('template');
    texts.forEach((node) => {
      template.innerHTML = window.Prism.highlight(node.data, grammar, 'wolfram');
      node.replaceWith(template.content);
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.wl-assoc-pill')) {
      e.preventDefault();
      e.target.click();
    }
  });

  document.addEventListener('click', (e) => {
    // Handle Color Swatches and Entity Pills
    const colorSwatch = e.target.closest('.wl-color-swatch');
    const entityPill = e.target.closest('.wl-entity-pill');
    
    if (colorSwatch || entityPill) {
      const el = colorSwatch || entityPill;
      const parent = el.closest('.wl-color-container') || el.closest('.wl-entity-container');
      const textNode = parent ? parent.querySelector('.wl-color-text, .wl-entity-text') : null;
      if (textNode) {
        copyToClipboard(textNode.textContent.trim(), el);
      }
      return;
    }

    // Handle Association Pills
    const assocPill = e.target.closest('.wl-assoc-pill');
    if (assocPill) {
      const container = assocPill.closest('.wl-assoc-container');
      const content = container.querySelector('.wl-assoc-content');
      const toggle = assocPill.querySelector('.wl-assoc-toggle');
      
      if (e.altKey || e.metaKey) {
        const textNode = container.querySelector('.wl-assoc-text');
        if (textNode) {
          copyToClipboard(textNode.textContent.trim(), assocPill);
        }
        return;
      }
      
      if (content.classList.contains('wl-assoc-collapsed')) {
        if (content.wlLater) { // left out of the page until now: colour it and put it in
          colourTextNodes(content.wlLater);
          content.append(content.wlLater);
          content.wlLater = null;
        }
        content.classList.remove('wl-assoc-collapsed');
        content.classList.add('wl-assoc-expanded');
        content.style.display = '';
        toggle.textContent = '\u2212';
        assocPill.classList.add('is-expanded');
        assocPill.setAttribute('aria-expanded', 'true');
      } else {
        content.classList.remove('wl-assoc-expanded');
        content.classList.add('wl-assoc-collapsed');
        content.style.display = 'none';
        toggle.textContent = '+';
        assocPill.classList.remove('is-expanded');
        assocPill.setAttribute('aria-expanded', 'false');
      }
    }
  });

})();
