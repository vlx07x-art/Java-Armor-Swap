import { world, system } from "@minecraft/server";

const slots = ["Head", "Chest", "Legs", "Feet"];
const previous = new Map();

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const equipment = player.getComponent("minecraft:equippable");
    if (!equipment) continue;

    const current = slots.map(slot => {
      const item = equipment.getEquipment(slot);
      return item ? item.typeId : "empty";
    });

    const old = previous.get(player.id);

    if (old && current.some((item, i) => item !== old[i])) {
      console.warn("Armor equipment changed!");
    }

    previous.set(player.id, current);
  }
}, 1);
