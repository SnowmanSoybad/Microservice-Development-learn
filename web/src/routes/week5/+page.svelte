<script lang="ts">
  type CourtItem = {
    id: string;
    name: string;
    unitPriceSatang: number;
    hour: number;
    available: boolean;
  };

  type LoadStatus =
    | "idle"
    | "loading"
    | "success"
    | "empty"
    | "http-error"
    | "network-error";

  let status = $state<LoadStatus>("idle");
  let items = $state<CourtItem[]>([]);
  let message = $state("กดปุ่มเพื่อโหลดรายการสนาม");

  async function loadCatalog() {
    status = "loading";
    message = "กำลังโหลดข้อมูล...";
    items = [];

    try {
      const response = await globalThis.fetch("/week5/catalog.json");

      if (!response.ok) {
        status = "http-error";
        message = `โหลดข้อมูลไม่สำเร็จ (HTTP ${response.status})`;
        return;
      }

      const data = (await response.json()) as CourtItem[];

      if (data.length === 0) {
        status = "empty";
        message = "ไม่มีสนามให้จอง";
        return;
      }

      items = data;
      status = "success";
      message = `พบสนามทั้งหมด ${data.length} รายการ`;
    } catch {
      status = "network-error";
      message = "เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง";
    }
  }
</script>

<main>
  <h1>ระบบจองสนามแบดมินตัน</h1>

  <button type="button" onclick={loadCatalog} disabled={status === "loading"}>
    โหลดข้อมูลจำลอง
  </button>

  <section id="catalog-result" aria-live="polite">
    <p>{message}</p>

    {#if status === "success"}
      <ul>
        {#each items as item (item.id)}
          <li>
            <strong>{item.name}</strong> ({item.id}) — {item.unitPriceSatang} สตางค์ / {item.hour} ชั่วโมง ({item.available ? "ว่าง" : "ไม่ว่าง"})
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</main>