// 存檔：手機瀏覽器一份；在 Claude 私人網頁裡再存一份雲端（只有本人看得到）。開啟時拿比較新的那份。
(function () {
  const S = window.S, KEY = 'shop_save_v1', BAK = 'shop_backup_';
  let ref = null, timer = 0, last = 0, busy = false, pend = null, ready = false;
  const local = () => { try { const j = JSON.parse(localStorage.getItem(KEY)); return j && j.v === 1 ? j : null; } catch (e) { return null; } };
  const limit = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
  S.NOSAVE = /[#&]test/.test(location.hash);
  // 回傳 {st, cloud:true/false}；雲端存在但讀不到時 fail＝true，這次就不寫雲端，免得蓋掉
  S.load = async function () {
    if (S.NOSAVE) return { st: null };
    const l = local(); let c = null, fail = false;
    if (window.claude && window.claude.use) {
      try {
        const x = await limit(Promise.all([window.claude.use('db'), window.claude.use('user')]), 9000);
        const id = x && x[0] && x[1] && (await limit(Promise.resolve(x[1].id()), 5000));
        if (id) {
          const r = x[0].doc('data/users/' + id + '/shopsave');
          const snap = await limit(Promise.resolve(r.get()), 9000);
          if (snap && !(snap.metadata && snap.metadata.fromCache)) { ref = r; if (snap.exists) c = JSON.parse(snap.data().json); } else fail = true;
        } else fail = true;
      } catch (e) { fail = true; }
    }
    ready = true;
    const st = c && (!l || c.at >= l.at) ? c : l;
    if (l) try { const k = BAK + (new Date().getDay() % 3); localStorage.setItem(k, JSON.stringify(l)); } catch (e) { /* 空間不夠就不留舊檔 */ }
    return { st, cloud: !!ref, fail };
  };
  function push() {
    timer = 0; if (busy || !pend || !ref) return;
    const j = pend; pend = null; busy = true;
    Promise.resolve(ref.set({ json: j, at: Date.now() })).catch(() => { pend = pend || j; }).then(() => { busy = false; last = Date.now(); if (pend) plan(); });
  }
  function plan(now) { if (now) { clearTimeout(timer); push(); } else if (!timer) timer = setTimeout(push, Math.max(500, 8000 - (Date.now() - last))); }
  S.save = function (st, now) {
    if (S.NOSAVE || !ready) return true;
    st.at = Date.now(); const j = JSON.stringify(st); let ok = true;
    try { localStorage.setItem(KEY, j); } catch (e) { ok = !!ref; }
    if (ref) { pend = j; plan(now); }
    return ok;
  };
})();
