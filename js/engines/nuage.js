/**
 * nuage.js — Calculs réseau, AWS et Oracle tels que le cours les pose.
 *
 * cidr / contains : plages d'adresses ; AWS réserve 5 adresses par sous-réseau
 * iam             : refus explicite, sinon autorisation, sinon refus implicite
 * bill            : calcul au temps, disque au Gio-mois (730 h), disque facturé même arrêté
 * readUnits       : DynamoDB facture ce qu'il lit, par 4 Ko, avant tout filtre
 * oracle          : premier refus rencontré par un compte, dans l'ordre des contrôles
 */
(function (root) {
  'use strict';
  const NF = (root.NF19 = root.NF19 || {});
  const MONTH = 730;

  const toNumber = (ip) => ip.split('.').reduce((n, o) => n * 256 + Number(o), 0);
  const toIp = (n) => [16777216, 65536, 256, 1].map((d) => Math.floor(n / d) % 256).join('.');
  function cidr(text) {
    const [ip, bits] = text.split('/');
    const size = 2 ** (32 - Number(bits));
    const first = Math.floor(toNumber(ip) / size) * size;
    return { first: toIp(first), last: toIp(first + size - 1), size, aws: size - 5 };
  }
  function contains(text, ip) {
    const c = cidr(text);
    return toNumber(ip) >= toNumber(c.first) && toNumber(ip) <= toNumber(c.last);
  }

  const matches = (pattern, value) => new RegExp('^' + pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(value);
  /** statements : [{ effect, action, resource }]. */
  function iam(statements, action, resource) {
    const hit = statements.filter((s) => matches(s.action, action) && matches(s.resource, resource));
    if (hit.some((s) => s.effect === 'Deny')) return 'refus explicite';
    return hit.length ? 'autorisé' : 'refus implicite';
  }

  function bill({ hours, rate, gib, gibPrice, running }) {
    const compute = running ? hours * rate : 0;
    const disk = gib * gibPrice * (hours / MONTH);
    return { compute, disk, total: compute + disk };
  }

  const readUnits = (ko, strong) => Math.ceil(ko / 4) * (strong ? 1 : 0.5);
  const writeUnits = (ko, { indexes = 0, transaction = false } = {}) => Math.ceil(ko) * (1 + indexes) * (transaction ? 2 : 1);

  /** account : { locked, expired, privs, quota, used } ; step : 'connexion' | 'create' | 'insert'. */
  function oracle(account, step, ko) {
    if (account.locked) return 'ORA-28000';
    if (account.expired) return 'ORA-28001';
    if (!account.privs.includes('CREATE SESSION')) return 'ORA-01045';
    if (step === 'connexion') return 'réussite';
    if (!account.privs.includes('CREATE TABLE')) return 'ORA-01031';
    if (step === 'create' || account.privs.includes('UNLIMITED TABLESPACE')) return 'réussite';
    if (!account.quota) return 'ORA-01950';
    return account.used + ko > account.quota ? 'ORA-01536' : 'réussite';
  }

  NF.nuage = { MONTH, cidr, contains, iam, bill, readUnits, writeUnits, oracle };
})(typeof window !== 'undefined' ? window : globalThis);
