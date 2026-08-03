<script lang="ts">
  import { toast } from "../../ui/toast.svelte";
</script>

{#if toast.message}
  <div
    class="fixed right-4 bottom-4 z-50 max-w-sm rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg"
    role="status"
  >
    {toast.message}
  </div>
{/if}
