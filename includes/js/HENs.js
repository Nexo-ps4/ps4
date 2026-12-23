var GOLDHEN_VERSIONS = {
    'GHv2.4b19.3':  'goldhen_v2.4b19.3.bin',
    'GHv2.4b18.14': 'goldhen_v2.4b18.14.bin',
    'GHv2.4b18.13': 'goldhen_v2.4b18.13.bin',
    'GHv2.4b18.12': 'goldhen_v2.4b18.12.bin',
    'GHv2.4b18.10': 'goldhen_v2.4b18.10.bin',
    'GHv2.4b18.9':  'goldhen_v2.4b18.9.bin',
    // XeMo 14.04-only ports of GoldHEN 2.4b18.13 (b18.13 forward-ported to
    // 14.04). These are ONLY valid on FW 14.04 -- see isGoldHENVersionAllowed.
    'GHv2.4b18.13_xemo1404':  'goldhen_v2.4b18.13_xemo1404.bin',
    'GHv2.4b18.13_port1404':  'goldhen_v2.4b18.13_port1404.bin',
};

var GOLDHEN_DEFAULT = 'GHv2.4b18.14';
// Per-firmware default GoldHEN. On 14.04 we default to the XeMo port (v2.4b19.3 also selectable).
var GOLDHEN_DEFAULT_1404 = 'GHv2.4b18.13_xemo1404';
var HEN_BASE_PATH   = './includes/payloads/HEN/';
var DEFAULT_HEN     = "GoldHEN";

// [XEMO] getPs4FwVersion() returns a STRING ("14.04") - compare as a number.
function fwNumNow() { var v = parseFloat(getPs4FwVersion()); return isNaN(v) ? null : v; }

// Returns the default GoldHEN version key for the current firmware.
function goldHenDefaultForFw() {
    var fw = fwNumNow();
    if (fw === 14.04) return GOLDHEN_DEFAULT_1404;
    if (fw !== null && fw >= 6.00 && fw <= 6.70) return 'GHv2.4b19.3';
    return GOLDHEN_DEFAULT;
}

function GoldHEN() {
    var fwDefault = goldHenDefaultForFw();
    var version = storage.getString('GHVer', fwDefault);
    // A stored version that is not valid for this firmware falls back to the
    // firmware default (keeps the 14.04-only ports off every other FW).
    if (!GOLDHEN_VERSIONS[version] || !isGoldHENVersionAllowed(version)) {
        version = fwDefault;
    }
    var filename = GOLDHEN_VERSIONS[version] || GOLDHEN_VERSIONS[fwDefault];
    storage.session.set('payload_path', HEN_BASE_PATH + filename);
}

function PS4HEN() {
    var PS4HENFile = "";
    if (getPs4FwVersion() == 4.74) PS4HENFile = "PS4HEN-474.bin";
    else if (getPs4FwVersion() == 4.55) PS4HENFile = "PS4HEN-455.bin";
    else PS4HENFile = "PS4HEN.bin";

    storage.session.set('payload_path', HEN_BASE_PATH + PS4HENFile);
}

function nexHEN() {   // [XEMO 2026-12-20] the "nexHEN" slot is XeMo HEN
    storage.session.set('payload_path', HEN_BASE_PATH + 'xemohen.bin');
}
function xemoHenAllowed() { var f = fwNumNow(); return f !== null && f >= 5.05 && f <= 14.04; }

// [XEMO 2026-12-17] GoldHEN only (owner): PS4HEN / nexHEN are no longer offered or loaded, whatever a browser remembers.
// [XEMO 2026-12-20] GoldHEN or XeMo HEN (owner); PS4HEN / stock nexHEN stay off.
function chooseHEN() {
    if (user.currentJbFlavor === 'nexHEN' && xemoHenAllowed()) { nexHEN(); return; }
    user.currentJbFlavor = 'GoldHEN';
    GoldHEN();
}

function setGoldHENVer(value) {
    var fwDefault = goldHenDefaultForFw();
    // Run centralized check
    if (!isGoldHENVersionAllowed(value)) {
        alert(window.lang.unsupportedFirmware + user.ps4Fw);
        value = fwDefault;
        // reset to the firmware default if this firmware doesn't support the choice
        var goldHenRadio = document.querySelector('input[name="goldhen"][value="' + fwDefault + '"]');
        if (goldHenRadio) goldHenRadio.checked = true;
    }
    if (!GOLDHEN_VERSIONS[value]) {
        value = fwDefault;
    }
    storage.set('GHVer', value);
}

function loadGoldHENVer() {
    var fwDefault = goldHenDefaultForFw();
    var goldHenVer = storage.getString('GHVer', fwDefault);
    // Fall back to the firmware default if the stored value is no longer valid
    // for this firmware (e.g. a 14.04-only XeMo port stored then opened elsewhere)
    if (!GOLDHEN_VERSIONS[goldHenVer] || !isGoldHENVersionAllowed(goldHenVer)) {
        goldHenVer = fwDefault;
    }
    var goldHenRadio = document.querySelector('input[name="goldhen"][value="' + goldHenVer + '"]');
    if (goldHenRadio) goldHenRadio.checked = true;
}

function isGoldHENVersionAllowed(version) {
    var fw = fwNumNow();

    // The XeMo 14.04 ports are ONLY ever valid on 14.04. Never offered/loaded
    // on any other firmware.
    if (version === 'GHv2.4b18.13_xemo1404' || version === 'GHv2.4b18.13_port1404') {
        return fw === 14.04;
    }

    // GoldHEN v2.4b19.3 supports all GoldHEN firmwares including 6.00-6.70 and 14.04.
    if (version === 'GHv2.4b19.3') {
        return fw === null || (fw >= 5.05 && fw <= 14.05);
    }

    // On 14.04 ONLY the two XeMo ports and v2.4b19.3 are permitted.
    if (fw === 14.04) {
        return false;
    }

    // Firmware above 14.04 (e.g. 14.05): keep WebKitty's stock behaviour.
    if (fw > 14.04) {
        return version === GOLDHEN_DEFAULT || version === 'GHv2.4b18.13' || version === 'GHv2.4b18.14';
    }

    // Firmware > 13.00: Only default and v18.12+ are allowed
    if (fw > 13.00) {
        return version === GOLDHEN_DEFAULT || version === 'GHv2.4b18.12' || version === 'GHv2.4b18.13' || version === 'GHv2.4b18.14';
    }

    // 6.00-6.70 support requires v2.4b19.3
    if (fw >= 6.00 && fw <= 6.70) {
        return false;
    }

    // Default fallback for supported lower firmwares
    return true;
}

function saveJbFlavor(name, value) {
    if (value !== 'nexHEN') value = 'GoldHEN';   // [XEMO] GoldHEN or XeMo HEN
    storage.set('jailbreakFlavor', value);
    // Sync the other radio button
    var otherName = (name === 'hen') ? 'hen2' : 'hen';
    var otherHenRadio = document.querySelector('input[name="' + otherName + '"][value="' + value + '"]');
    if (otherHenRadio) otherHenRadio.checked = true;
    user.currentJbFlavor = value;
    chooseHEN();
}

function loadJbFlavor() {
    var flavor = storage.getString('jailbreakFlavor', 'GoldHEN');   // [XEMO] GoldHEN or XeMo HEN
    if (flavor !== 'nexHEN') flavor = 'GoldHEN';
    user.currentJbFlavor = flavor;
    var henRadio  = document.querySelector('input[name="hen"][value="' + flavor + '"]');
    var hen2Radio = document.querySelector('input[name="hen2"][value="' + flavor + '"]');
    if (henRadio)  henRadio.checked  = true;
    if (hen2Radio) hen2Radio.checked = true;
}

// Show or hide HEN radio buttons based on firmware support
function updateHenFlavorVisibility(fwVersion) {
    var fwNum = parseFloat(fwVersion);
    if (isNaN(fwNum)) return;
    var hideGoldHEN = (fwNum > 14.05 || fwNum < 5.05) ? true : false;

    var hidenexHEN = (fwNum > 14.04 || fwNum < 5.05);   // [XEMO] XeMo HEN 5.05-14.04

    var hidePS4HEN = true;   // [XEMO] GoldHEN only

    var goldHenInputInitial = document.getElementById('goldhen-label-initial');
    var goldHenInputExploit = document.getElementById('goldhen-label-exploit');
    var goldHenVersionSelector = document.getElementById('chooseGoldHEN');

    var nexHENInputInitial = document.getElementById('nexHEN-label-initial');
    var nexHENInputExploit = document.getElementById('nexHEN-label-exploit');

    var PS4HENInputInitial = document.getElementById('PS4HEN-label-initial');
    var PS4HENInputExploit = document.getElementById('PS4HEN-label-exploit');

    if (hideGoldHEN) {
        if (goldHenInputInitial && goldHenInputExploit && goldHenVersionSelector) {
            toggleVisibility(goldHenInputInitial.id, !hideGoldHEN);
            toggleVisibility(goldHenInputExploit.id, !hideGoldHEN);
            toggleVisibility(goldHenVersionSelector.id, !hideGoldHEN);
        }

        // [XEMO] no switch to PS4HEN any more: this firmware just has no GoldHEN here
    }

    if (nexHENInputInitial) toggleVisibility(nexHENInputInitial.id, !hidenexHEN);
    if (nexHENInputExploit) toggleVisibility(nexHENInputExploit.id, !hidenexHEN);

    if (PS4HENInputInitial) toggleVisibility(PS4HENInputInitial.id, !hidePS4HEN);
    if (PS4HENInputExploit) toggleVisibility(PS4HENInputExploit.id, !hidePS4HEN);

    // On 14.04 ONLY the XeMo ports are offered: show #goldhen-1404-only and
    // hide all stock GoldHEN version radios. Every other firmware is unchanged
    // (stock versions shown, XeMo ports hidden).
    var _pp = document.getElementById('proPortBox');
    if (_pp) _pp.style.display = (fwNum === 14.04) ? 'block' : 'none';   // [XEMO] PS4 Pro option on 14.04 only
    if (document.getElementById('goldhen-1404-only')) {
        toggleVisibility('goldhen-1404-only', fwNum === 14.04);
    }
    if (document.getElementById('goldhen-stock-versions')) {
        toggleVisibility('goldhen-stock-versions', fwNum !== 14.04);
    }
}