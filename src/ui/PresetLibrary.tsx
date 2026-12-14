import {quantity, t} from '../i18n';

import React, {useMemo, useState} from 'react';

import {useEditor, useStore} from '../context';
import {PRESET_CATEGORIES, filterPresets} from '../domain/presetCatalog';
import {PRESETS} from '../domain/presets';
import {Icon} from './Icons';

const ALL_FEATURES = Array.from(
  new Map(PRESETS.flatMap((preset) => preset.features.map((feature) => [feature.label, feature] as const))).values(),
).sort((a, b) => a.label.localeCompare(b.label, 'en'));

export function PresetLibrary() {
  const {store, actions} = useEditor();
  const {project} = useStore(store);
  const [search, setSearch] = useState('');
  const [tagSearch, setTagSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [features, setFeatures] = useState<string[]>([]);
  const [expandedPreset, setExpandedPreset] = useState<string | null>(null);
  function filterByFeature(label: string) {
    setFeatures((current) =>
      current.includes(label) ? current.filter((feature) => feature !== label) : [...current, label],
    );
    setSearch('');
    setCategory('all');
  }
  function featureTag(item: {label: string; description: string}) {
    return (
      <button
        type="button"
        className={`preset-tag ${item.label === 'Interactive' ? 'interactive' : ''}`}
        key={item.label}
        title={t('{0}\n{1} {2} filter', item.description, features.includes(item.label) ? 'Remove' : 'Add', item.label)}
        aria-label={t('Filter by {0}', item.label)}
        aria-pressed={features.includes(item.label)}
        onClick={() => filterByFeature(item.label)}
      >
        {t(item.label)}
      </button>
    );
  }
  // Compare runtime options too: worlds and child effects are part of a preset.
  const selected = useMemo(
    () =>
      PRESETS.find(
        (preset) =>
          JSON.stringify(preset.project.config) === JSON.stringify(project.config) &&
          JSON.stringify(preset.project.options) === JSON.stringify(project.options) &&
          JSON.stringify(preset.project.textures) === JSON.stringify(project.textures),
      ),
    [project.config, project.options, project.textures],
  );
  const visible = filterPresets(PRESETS, search, category, features);
  const tagWords = tagSearch.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visibleFeatures = ALL_FEATURES.filter((feature) => {
    const text = `${feature.label} ${feature.description} ${t(feature.label)} ${t(feature.description)}`.toLowerCase();
    return tagWords.every((word) => text.includes(word));
  });
  return (
    <aside className="library" aria-label={t('Preset library')}>
      <div className="panel-heading">
        <span>{t('EXPLORER')}</span>
        <span className="count-badge">{PRESETS.length}</span>
      </div>
      <div className="library-intro">
        <h2>{t('A spark of inspiration')}</h2>
        <p>{t('Explore effects by emitter feature.')}</p>
      </div>
      <label className="search-field">
        <Icon name="search" />
        <input
          data-preset-search
          aria-label={t('Search presets')}
          placeholder={t('Effect or config feature…')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <kbd>/</kbd>
      </label>
      <div className="library-filter">
        <label htmlFor="preset-category">{t('Browse by feature')}</label>
        <select id="preset-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">
            {t('All examples (')}
            {PRESETS.length})
          </option>
          {PRESET_CATEGORIES.map((group) => (
            <option key={group.id} value={group.id}>
              {t(group.label)} ({PRESETS.filter((p) => p.category === group.id).length})
            </option>
          ))}
        </select>
        <span className="preset-results" role="status">
          {quantity(visible.length, 'examples')}
        </span>
      </div>
      <details className="preset-tag-catalog" open>
        <summary>
          {t('All config features')} <span>({ALL_FEATURES.length})</span>
        </summary>
        <p>{t('Select tags to match all selected features.')}</p>
        <div className="search-field preset-tag-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label={t('Search tags')}
            placeholder={t('Find a config feature…')}
            value={tagSearch}
            onChange={(event) => setTagSearch(event.target.value)}
          />
          {tagSearch && (
            <button
              type="button"
              className="icon-button"
              aria-label={t('Clear tag search')}
              onClick={() => setTagSearch('')}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
        <span className="preset-tag-results" role="status">
          {visibleFeatures.length} {t('of')} {quantity(ALL_FEATURES.length, 'tags')}
        </span>
        <div className="preset-tag-picker" role="group" aria-label={t('All feature tags')}>
          {visibleFeatures.map(featureTag)}
          {!visibleFeatures.length && <p>{t('No tags match your search.')}</p>}
        </div>
      </details>
      {features.length > 0 && (
        <div className="preset-active-filter">
          <span>{t('Match all selected features:')}</span>
          {features.map((feature) => (
            <button
              key={feature}
              type="button"
              className="preset-tag"
              aria-label={t('Remove feature filter {0}', feature)}
              onClick={() => setFeatures((current) => current.filter((item) => item !== feature))}
            >
              {t(feature)} ×
            </button>
          ))}
          <button
            type="button"
            className="text-button"
            aria-label={t('Clear all feature filters')}
            onClick={() => setFeatures([])}
          >
            {t('Clear all')}
          </button>
        </div>
      )}
      {selected && (
        <details className="preset-feature-guide" key={selected.id}>
          <summary>
            {t('Features in')} {t(selected.name)}
          </summary>
          <p>{t(selected.description)}</p>
          <ul>
            {selected.features.map((feature) => (
              <li key={feature.label}>
                {featureTag(feature)}
                <span>{t(feature.description)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="presets">
        {PRESET_CATEGORIES.map((group) => {
          const members = visible.filter((p) => p.category === group.id);
          if (!members.length) return null;
          return (
            <section className="preset-group" key={group.id} aria-label={t(group.label)}>
              <h3 className="preset-group-heading">
                {t(group.label)}
                <span>{members.length}</span>
              </h3>
              {members.map((preset, index) => {
                const orderedFeatures = [
                  ...preset.features.filter((f) => f.label === 'Interactive'),
                  ...preset.features.filter((f) => f.label !== 'Interactive'),
                ];
                const limit = preset.project.scene.followPointer ? 3 : 2;
                const expanded = expandedPreset === preset.id;
                const shownFeatures = expanded ? orderedFeatures : orderedFeatures.slice(0, limit);
                return (
                  <div className={`preset-card ${selected?.id === preset.id ? 'selected' : ''}`} key={preset.id}>
                    <button
                      type="button"
                      className="preset-select"
                      aria-pressed={selected?.id === preset.id}
                      title={t(preset.description)}
                      onClick={() => actions.preset(preset)}
                    >
                      <span
                        className={`preset-art art-${preset.id}`}
                        style={{'--effect-color': preset.color} as React.CSSProperties}
                      >
                        <img src={preset.project.textures[0].url} alt="" />
                        {Array.from({length: 9}, (_, i) => (
                          <i
                            key={i}
                            style={{
                              left: `${18 + ((i * 37 + index * 11) % 65)}%`,
                              top: `${12 + ((i * 23 + index * 17) % 76)}%`,
                              width: `${2 + (i % 4)}px`,
                              height: `${2 + (i % 4)}px`,
                              opacity: 0.3 + (i % 3) * 0.25,
                            }}
                          />
                        ))}
                      </span>
                      <span className="preset-info">
                        <strong>{t(preset.name)}</strong>
                        <small>{t(preset.description)}</small>
                      </span>
                      <span className="preset-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </button>
                    <div className="preset-tags">
                      {shownFeatures.map(featureTag)}
                      {orderedFeatures.length > limit && (
                        <button
                          type="button"
                          className="preset-tag more"
                          aria-label={t('{0} features in {1}', expanded ? 'Hide' : 'Show all', preset.name)}
                          aria-expanded={expanded}
                          onClick={() => setExpandedPreset(expanded ? null : preset.id)}
                        >
                          {t(expanded ? 'Less' : `+${orderedFeatures.length - limit}`)}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}
        {!visible.length && (
          <div className="preset-empty">
            <p>{t('No examples match these filters.')}</p>
            <button
              className="text-button"
              onClick={() => {
                setSearch('');
                setCategory('all');
                setFeatures([]);
              }}
            >
              {t('Clear filters')}
            </button>
          </div>
        )}
      </div>
      <div className="library-bottom">
        <button className="text-button" onClick={() => store.patch({modal: 'config'})}>
          {t('Explore the configuration ↗')}
        </button>
      </div>
    </aside>
  );
}
