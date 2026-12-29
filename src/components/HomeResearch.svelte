<script lang="ts">
  import { ArrowRight } from '@lucide/svelte';
  import type { Program } from '../lib/data/lab';

  type Topic = Pick<Program, 'id' | 'title' | 'summary'>;
  let { programs }: { programs: Topic[] } = $props();
</script>

{#snippet layer(heading: string, topics: Topic[], kind: 'aims' | 'foundations')}
  <div class="research-layer {kind}" role="group" aria-labelledby={'research-' + kind}>
    <h3 id={'research-' + kind}>{heading}</h3>
    <ul class="direction-list" role="list">
      {#each topics as program (program.id)}
        <li data-home-direction={program.id}>
          <a class="direction-link" href={'/research/#' + program.id} aria-labelledby={'home-' + program.id} data-home-program={program.id}>
            <h4 id={'home-' + program.id}>{program.title}</h4>
            <ArrowRight size={18} aria-hidden="true" />
            <p>{program.summary}</p>
          </a>
        </li>
      {/each}
    </ul>
  </div>
{/snippet}

<section class="wrap research-overview" aria-label="Research directions">
  <h2>Research directions</h2>
  <div class="research-map">
    {@render layer('Research aims', programs.slice(0, 2), 'aims')}

    <div class="research-connection" aria-hidden="true">
      <span class="aim-branches"></span>
      <span class="connection-stem"></span>
      <span class="foundation-branches"></span>
    </div>

    {@render layer('Shared foundations', programs.slice(2), 'foundations')}
  </div>
</section>

<style>
  .research-overview {
    container: home-directions / inline-size;
    padding-block: clamp(2.75rem, 5vw, 4.5rem);
  }
  .research-overview h2 { font-size: clamp(1.75rem, 3cqi, 2rem); line-height: 1.2; }
  .research-map {
    --layer-padding: clamp(.875rem, 2.5cqi, 1.5rem);
    --connection-line: color-mix(in srgb, var(--color-muted) 72%, var(--color-paper));
    margin-top: 1.5rem;
  }
  .research-layer { border: 1px solid var(--color-line); }
  .foundations { background: var(--color-canvas); }
  .research-layer h3 {
    padding: .875rem var(--layer-padding) .125rem;
    color: var(--color-muted);
    font-size: .9375rem;
    font-weight: 600;
    line-height: 1.4;
  }
  .direction-list {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .direction-list > li + li { border-top: 1px solid var(--color-line); }
  .direction-link {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-content: start;
    align-items: start;
    gap: .375rem .75rem;
    min-height: 44px;
    height: 100%;
    padding: .875rem var(--layer-padding) 1rem;
  }
  .direction-link h4 { font-size: 1.125rem; line-height: 1.3; }
  .direction-link p { grid-column: 1 / -1; font-size: 1rem; line-height: 1.5; }
  .direction-link :global(svg) { margin-top: .125rem; color: var(--color-action); }
  .direction-link:focus-visible { outline-offset: -3px; }
  .direction-link:is(:hover, :focus-visible) h4 {
    color: var(--color-action);
    text-decoration: underline;
    text-underline-offset: .2em;
  }
  .research-connection { display: grid; justify-items: center; }
  .connection-stem {
    position: relative;
    block-size: 1rem;
    border-inline-start: 1px solid var(--connection-line);
  }
  .connection-stem::before {
    position: absolute;
    content: '';
    inset-block-start: .125rem;
    inset-inline-start: -.25rem;
    inline-size: .4375rem;
    block-size: .4375rem;
    border: solid var(--connection-line);
    border-width: 1px 0 0 1px;
    transform: rotate(45deg);
  }
  .aim-branches, .foundation-branches {
    position: relative;
    block-size: .875rem;
    inline-size: 0;
    border-inline-start: 1px solid var(--connection-line);
  }
  @container home-directions (min-width: 42rem) {
    .aims .direction-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .aims li + li { border-top: 0; border-inline-start: 1px solid var(--color-line); }
    .aim-branches {
      block-size: 1.125rem;
      inline-size: 50%;
      border: solid var(--connection-line);
      border-width: 0 1px 1px;
    }
  }
  @container home-directions (min-width: 57rem) {
    .foundations .direction-list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .foundations li + li { border-top: 0; border-inline-start: 1px solid var(--color-line); }
    .foundation-branches {
      block-size: 1.125rem;
      inline-size: calc(100% * 2 / 3);
      border: solid var(--connection-line);
      border-width: 1px 1px 0;
    }
    .foundation-branches::after {
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-start: 50%;
      border-inline-start: 1px solid var(--connection-line);
    }
  }
</style>
