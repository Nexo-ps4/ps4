var GOLDHEN_VERSIONS = {
    'GHv2.4b19.2':  'goldhen_v2.4b19.2.bin',
    'GHv2.4b19':    'goldhen_v2.4b19.bin',
    'GHv2.4b18.14': 'goldhen_v2.4b18.14.bin',
    'GHv2.4b18.13': 'goldhen_v2.4b18.13.bin',
    'GHv2.4b18.12': 'goldhen_v2.4b18.12.bin',
    'GHv2.4b18.10': 'goldhen_v2.4b18.10.bin',
};

// Match XeMoNet default (v2.4b18.14), while automatically selecting v2.4b19.2 on 14.04 & 6.00-6.70
var GOLDHEN_DEFAULT      = 'GHv2.4b18.14';
var GOLDHEN_DEFAULT_1404 = 'GHv2.4b19.2';
var HEN_BASE_PATH        = './includes/payloads/HEN/';
var DEFAULT_HEN          = "GoldHEN";

function fwNumNow() {
    var v = parseFloat(getPs4FwVersion());
    return isNaN(v) ? null : v;
}

function goldHenDefaultForFw() {
    var fw = fwNumNow();
    if (fw === 14.04 || (fw !== null && fw >= 6.00 && fw <= 6.70)) {
        return GOLDHEN_DEFAULT_1404;
    }
    return GOLDHEN_DEFAULT;
}

function GoldHEN() {
    var fwDefault = goldHenDefaultForFw();
    var version = storage.getString('GHVer', fwDefault);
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

function nexHEN() {
    storage.session.set('payload_path', HEN_BASE_PATH + 'nexHEN-ps4.bin');
}

function altHenAllowed() {
    var f = fwNumNow();
    return f !== null && f >= 5.05 && f <= 14.04;
}

// Match XeMoNet: GoldHEN or secondary HEN (nexHEN); PS4HEN stays hidden/off
function chooseHEN() {
    if (user.currentJbFlavor === 'nexHEN' && altHenAllowed()) {
        nexHEN();
        return;
    }
    user.currentJbFlavor = 'GoldHEN';
    GoldHEN();
}

function setGoldHENVer(value) {
    var fwDefault = goldHenDefaultForFw();
    if (!isGoldHENVersionAllowed(value)) {
        alert(window.lang.unsupportedFirmware + user.ps4Fw);
        value = fwDefault;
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
    if (!GOLDHEN_VERSIONS[goldHenVer] || !isGoldHENVersionAllowed(goldHenVer)) {
        goldHenVer = fwDefault;
    }
    var goldHenRadio = document.querySelector('input[name="goldhen"][value="' + goldHenVer + '"]');
    if (goldHenRadio) goldHenRadio.checked = true;
}

function isGoldHENVersionAllowed(version) {
    var fw = fwNumNow();

    if (fw === null) {
        return true;
    }

    if (fw >= 14.04) {
        return version === 'GHv2.4b19.2' || version === 'GHv2.4b19';
    }

    if (fw > 13.00) {
        return version === 'GHv2.4b19.2' || version === 'GHv2.4b19' || version === 'GHv2.4b18.14' || version === 'GHv2.4b18.13' || version === 'GHv2.4b18.12';
    }

    if (fw >= 6.00 && fw <= 6.70) {
        return version === 'GHv2.4b19.2' || version === 'GHv2.4b19';
    }

    return true;
}

function saveJbFlavor(name, value) {
    if (value !== 'nexHEN') value = 'GoldHEN';
    storage.set('jailbreakFlavor', value);
    var otherName = (name === 'hen') ? 'hen2' : 'hen';
    var otherHenRadio = document.querySelector('input[name="' + otherName + '"][value="' + value + '"]');
    if (otherHenRadio) otherHenRadio.checked = true;
    user.currentJbFlavor = value;
    chooseHEN();
}

function loadJbFlavor() {
    var flavor = storage.getString('jailbreakFlavor', 'GoldHEN');
    if (flavor !== 'nexHEN') flavor = 'GoldHEN';
    user.currentJbFlavor = flavor;
    var henRadio  = document.querySelector('input[name="hen"][value="' + flavor + '"]');
    var hen2Radio = document.querySelector('input[name="hen2"][value="' + flavor + '"]');
    if (henRadio)  henRadio.checked  = true;
    if (hen2Radio) hen2Radio.checked = true;
}

// Show or hide HEN radio buttons based on firmware support (matching XeMoNet)
function updateHenFlavorVisibility(fwVersion) {
    var fwNum = parseFloat(fwVersion);
    if (isNaN(fwNum)) return;
    var hideGoldHEN = (fwNum > 14.05 || fwNum < 5.05) ? true : false;
    var hidenexHEN  = (fwNum > 14.04 || fwNum < 5.05);
    var hidePS4HEN  = true;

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
    }

    if (nexHENInputInitial) toggleVisibility(nexHENInputInitial.id, !hidenexHEN);
    if (nexHENInputExploit) toggleVisibility(nexHENInputExploit.id, !hidenexHEN);

    if (PS4HENInputInitial) toggleVisibility(PS4HENInputInitial.id, !hidePS4HEN);
    if (PS4HENInputExploit) toggleVisibility(PS4HENInputExploit.id, !hidePS4HEN);
}