(function () {
      var c = window.MY_APP || {};
      var dl = document.getElementById('dl');
      if (c.downloadSkachun) { dl.href = c.downloadSkachun; dl.textContent = 'Скачать для Windows'; dl.className = 'btn'; }
      var mail = document.getElementById('mail');
      if (c.supportEmail) { mail.href = 'mailto:' + c.supportEmail; }
      var price = (c.prices && c.prices.month) || 699;
      document.getElementById('price').textContent = price;
      var emailEl = document.getElementById('email'), consent = document.getElementById('consent'), msg = document.getElementById('buyMsg'), buy = document.getElementById('buy');
      function say(t, err) { msg.textContent = t; msg.className = 'msg' + (err ? ' error' : ''); }
      emailEl.addEventListener('input', function () { emailEl.classList.remove('bad'); say('', false); });
      consent.addEventListener('change', function () { consent.parentNode.classList.remove('bad'); say('', false); });
      buy.addEventListener('click', function (e) {
        e.preventDefault();
        if (buy.classList.contains('loading')) return;
        var email = emailEl.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { emailEl.classList.add('bad'); emailEl.focus(); say('Напиши почту: на неё придёт чек и код лицензии', true); return; }
        if (!consent.checked) { consent.parentNode.classList.add('bad'); say('Поставь галочку «Согласен»', true); return; }
        var label = buy.innerHTML;
        buy.classList.add('loading'); buy.textContent = 'Открываю оплату…'; say('Создаю платёж, сейчас откроется страница оплаты…', false);
        function stop(t) { buy.classList.remove('loading'); buy.innerHTML = label; say(t, true); }
        fetch(c.payUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'create', plan: 'month', email: email }) })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (res.ok && res.data.confirmation_url) {
              try { localStorage.setItem('my_app_last_payment', res.data.id); } catch (x) {}
              window.location.href = res.data.confirmation_url; return;
            }
            var err = (res.data && res.data.error) || '';
            stop(err === 'bad_email' ? 'Проверь адрес почты.' : err === 'payments_not_configured' ? 'Оплата пока не подключена. Напиши в поддержку.' : 'Не получилось создать платёж. Попробуй позже.');
          })
          .catch(function () { stop('Нет связи с сервером. Проверь интернет.'); });
      });
      window.addEventListener('pageshow', function () { buy.classList.remove('loading'); });
      var tips = [
        'Установить можно только приложения, которые вы раньше скачивали под своим Apple ID.',
        'Используйте только свою учётную запись и приложения, на которые у вас есть право.',
        'Самая безопасная установка: через ваш компьютер под вашим Apple ID.',
        'Даже пятилетний ребёнок справится.',
        'Первое приложение ставится бесплатно.'
      ];
      var el = document.getElementById('tip'), i = 1;
      el.textContent = tips[0];
      setInterval(function () {
        el.className = 'off';
        setTimeout(function () { el.textContent = tips[i]; el.className = ''; i = (i + 1) % tips.length; }, 350);
      }, 5500);
    })();
  