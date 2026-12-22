// Only run on a toolbar click. No persistent content scripts or stored profile data.
function capture() {
  const lines = document.querySelector('main')?.innerText.split('\n').map(s=>s.trim()).filter(Boolean) || [];
  const owner = lines.findIndex(s => /^(Add section|Add profile section|Enhance profile)$/i.test(s));
  if (owner<1 || owner>40) return null;
  const keep = /^(About|Experience|Education|Projects|Skills|Languages|Honors & awards)$/i;
  const stop = /^(Activity|Featured|Services|Recommendations|Volunteer experience|Volunteering|Licenses & certifications|Connected apps|Interests|Organizations|People you may know|Courses|Publications|Causes|Show all posts)$/i;
  const output = [lines[0],'Add section'];
  let reading = false;
  for (const line of lines.slice(owner)) {
    const heading = line.replace(/\s*\(\d+\)$/,'');
    if (heading==='Profile language') break;
    if (keep.test(heading)) reading = true;
    if (stop.test(heading)) reading = false;
    if (reading) output.push(line);
  }
  return output.length>3 ? output.join('\n').slice(0,80000) : null;
}

async function deliver(text, url) {
  if (location.origin!=='http://127.0.0.1:4173' || location.pathname!=='/') return false;
  const wait = async selector => {
    for (let i=0;i<80;i++) {
      const el = document.querySelector(selector);
      if (el) return el;
      await new Promise(resolve=>setTimeout(resolve,100));
    }
  };
  const open = await wait('#v-create:not([hidden]) #openImport');
  if (!open) return false;
  open.click();
  const source = await wait('#importDialog[open] #sourceText');
  if (!source) return false;
  source.value = text;
  document.querySelector('#sourceLink').value = url;
  document.querySelector('#readImport').click();
  return true;
}

chrome.action.onClicked.addListener(async tab => {
  const status = (text,title) => Promise.all([
    chrome.action.setBadgeText({tabId:tab.id,text}),
    chrome.action.setTitle({tabId:tab.id,title})
  ]);
  if (!/^https:\/\/www\.linkedin\.com\/in\/[^/?#]+\/?(?:[?#].*)?$/.test(tab.url))
    return status('!', 'Open your own LinkedIn profile first.');
  try {
    const [{result}] = await chrome.scripting.executeScript({target:{tabId:tab.id},func:capture});
    if (!result) return status('!', 'Open your own English profile and scroll to Education first.');
    const dest = await chrome.tabs.create({url:'http://127.0.0.1:4173/#create'});
    for (let i=0;i<50;i++) {
      const current = await chrome.tabs.get(dest.id);
      if (current.status==='complete' && current.url==='http://127.0.0.1:4173/#create') {
        const [{result:ok}] = await chrome.scripting.executeScript({
          target:{tabId:dest.id},func:deliver,args:[result,tab.url.split(/[?#]/)[0]]
        });
        if (ok) return status('✓','Review your import in Pathfolio.');
        break;
      }
      await new Promise(resolve=>setTimeout(resolve,120));
    }
  } catch {}
  return status('!', 'Start Pathfolio on 127.0.0.1:4173, then try again.');
});
