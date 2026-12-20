/* DSM Rites — practices re-imagined as their own living scene ("сюжет").
 * A rite owns the run screen: it builds its UI inside `scr`, drives the world through ctx.W,
 * and calls ctx.finish(completed) when the person is done. Practices without a rite use the
 * generic water engine, so the catalogue can be adapted one practice at a time. */
(function () {
  "use strict";
  const list = {};
  window.DSMRites = {
    list,
    register(id, factory) { list[id] = factory; },
    has(id) { return Boolean(list[id]); },
    mount(id, scr, ctx) { return list[id] ? list[id](scr, ctx) : null; },
  };
})();
