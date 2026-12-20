import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_SITE_SETTINGS,
  mergeSiteSettings,
  normalizeExternalUrl,
  resolveSafeExternalUrl,
  validateSiteSettings,
} from './siteSettings.ts';

describe('siteSettings helpers', () => {
  it('normalizes valid http/https and bare domain URLs while rejecting unsafe schemes', () => {
    assert.equal(normalizeExternalUrl('https://facebook.com/earth616'), 'https://facebook.com/earth616');
    assert.equal(normalizeExternalUrl('facebook.com/earth616'), 'https://facebook.com/earth616');
    assert.equal(normalizeExternalUrl('javascript:alert(1)'), '');
    assert.equal(normalizeExternalUrl('data:text/html,<script>'), '');
    assert.equal(normalizeExternalUrl('not-a-domain'), '');
    assert.equal(resolveSafeExternalUrl('javascript:alert(1)', 'https://x.com'), 'https://x.com');
  });

  it('validates complete valid site settings and normalizes social links', () => {
    const result = validateSiteSettings({
      ...DEFAULT_SITE_SETTINGS,
      editorPublisher: '  মাহফুজ রহমান  ',
      facebookUrl: 'facebook.com/earth616bd',
    });
    assert.equal(result.valid, true);
    assert.equal(result.normalized.editorPublisher, 'মাহফুজ রহমান');
    assert.equal(result.normalized.facebookUrl, 'https://facebook.com/earth616bd');
  });

  it('flags invalid email, empty contact fields, and unsafe social URLs', () => {
    const result = validateSiteSettings({
      editorPublisher: '   ',
      officeAddress: '',
      phone: '',
      email: 'invalid-email',
      facebookUrl: 'javascript:void(0)',
      youtubeUrl: '',
      xUrl: 'ftp://x.com',
      instagramUrl: 'https://instagram.com/earth616',
    });
    assert.equal(result.valid, false);
    assert.ok(result.errors.editorPublisher);
    assert.ok(result.errors.officeAddress);
    assert.ok(result.errors.phone);
    assert.ok(result.errors.email);
    assert.ok(result.errors.facebookUrl);
    assert.ok(result.errors.youtubeUrl);
    assert.ok(result.errors.xUrl);
    assert.equal(result.errors.instagramUrl, undefined);
  });

  it('merges partial or unsafe persisted settings safely with defaults', () => {
    const merged = mergeSiteSettings({
      editorPublisher: 'নাসরিন সুলতানা',
      phone: '+৮৮০ ১৭১১-০০০০০০',
      facebookUrl: 'javascript:alert(1)',
      youtubeUrl: 'https://youtube.com/@earth616',
    });
    assert.equal(merged.editorPublisher, 'নাসরিন সুলতানা');
    assert.equal(merged.phone, '+৮৮০ ১৭১১-০০০০০০');
    assert.equal(merged.officeAddress, DEFAULT_SITE_SETTINGS.officeAddress);
    assert.equal(merged.facebookUrl, DEFAULT_SITE_SETTINGS.facebookUrl);
    assert.equal(merged.youtubeUrl, 'https://youtube.com/@earth616');
  });
});
