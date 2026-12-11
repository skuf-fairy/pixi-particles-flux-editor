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
        title={`${item.description}\n${features.includes(item.label) ? 'Remove' : 'Add'} ${item.label} filter`}
        aria-label={`Filter by ${item.label}`}
        aria-pressed={features.includes(item.label)}
        onClick={() => filterByFeature(item.label)}
      >
        {item.label}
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
    const text = `${feature.label} ${feature.description}`.toLowerCase();
    return tagWords.every((word) => text.includes(word));
  });
  return (
    <aside className="library" aria-label="Preset library">
      <div className="panel-heading">
        <span>EXPLORER</span>
        <span className="count-badge">{PRESETS.length}</span>
      </div>
      <div className="library-intro">
        <h2>A spark of inspiration</h2>
        <p>Explore effects by emitter feature.</p>
      </div>
      <label className="search-field">
        <Icon name="search" />
        <input
          aria-label="Search presets"
          placeholder="Effect or config feature…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <kbd>/</kbd>
      </label>
      <div className="library-filter">
        <label htmlFor="preset-category">Browse by feature</label>
        <select id="preset-category" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All examples ({PRESETS.length})</option>
          {PRESET_CATEGORIES.map((group) => (
            <option key={group.id} value={group.id}>
              {group.label} ({PRESETS.filter((p) => p.category === group.id).length})
            </option>
          ))}
        </select>
        <span className="preset-results" role="status">
          {visible.length} examples
        </span>
      </div>
      <details className="preset-tag-catalog" open>
        <summary>
          All config features <span>({ALL_FEATURES.length})</span>
        </summary>
        <p>Select tags to match all selected features.</p>
        <div className="search-field preset-tag-search">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search tags"
            placeholder="Find a config feature…"
            value={tagSearch}
            onChange={(event) => setTagSearch(event.target.value)}
          />
          {tagSearch && (
            <button
              type="button"
              className="icon-button"
              aria-label="Clear tag search"
              onClick={() => setTagSearch('')}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
        <span className="preset-tag-results" role="status">
          {visibleFeatures.length} of {ALL_FEATURES.length} tags
        </span>
        <div className="preset-tag-picker" role="group" aria-label="All feature tags">
          {visibleFeatures.map(featureTag)}
          {!visibleFeatures.length && <p>No tags match your search.</p>}
        </div>
      </details>
      {features.length > 0 && (
        <div className="preset-active-filter">
          <span>Match all selected features:</span>
          {features.map((feature) => (
            <button
              key={feature}
              type="button"
              className="preset-tag"
              aria-label={`Remove feature filter ${feature}`}
              onClick={() => setFeatures((current) => current.filter((item) => item !== feature))}
            >
              {feature} ×
            </button>
          ))}
          <button
            type="button"
            className="text-button"
            aria-label="Clear all feature filters"
            onClick={() => setFeatures([])}
          >
            Clear all
          </button>
        </div>
      )}
      {selected && (
        <details className="preset-feature-guide" key={selected.id}>
          <summary>Features in {selected.name}</summary>
          <p>{selected.description}</p>
          <ul>
            {selected.features.map((feature) => (
              <li key={feature.label}>
                {featureTag(feature)}
                <span>{feature.description}</span>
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
            <section className="preset-group" key={group.id} aria-label={group.label}>
              <h3 className="preset-group-heading">
                {group.label}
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
                      title={preset.description}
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
                        <strong>{preset.name}</strong>
                        <small>{preset.description}</small>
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
                          aria-label={`${expanded ? 'Hide' : 'Show all'} features in ${preset.name}`}
                          aria-expanded={expanded}
                          onClick={() => setExpandedPreset(expanded ? null : preset.id)}
                        >
                          {expanded ? 'Less' : `+${orderedFeatures.length - limit}`}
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
            <p>No examples match these filters.</p>
            <button
              className="text-button"
              onClick={() => {
                setSearch('');
                setCategory('all');
                setFeatures([]);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
      <div className="library-bottom">
        <button className="text-button" onClick={() => store.patch({modal: 'config'})}>
          Explore the configuration ↗
        </button>
      </div>
    </aside>
  );
}
