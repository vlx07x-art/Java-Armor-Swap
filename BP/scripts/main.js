import { world, system } from "@minecraft/server";

const previousEquipment = new Map();

const slots = [
  "Head",
  "Chest",
  "Legs",
  "Feet"
];

function getEquipment(player) {
  const component = player.getComponent("minecraft:equippable");
  if (!component) return null;

  return slots.map(slot => {
    const item = component.getEquipment(slot);
    return item ? item.typeId : "empty";
  });
}

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const current = getEquipment(player);
    if (!current) continue;

    const previous = previousEquipment.get(player.id);

    if (previous) {
      const changed = current.some(
        (item, index) => item !== previous[index]
      );

      if (changed) {
        console.warn(
          `[Java Armor Swap] Equipment changed: ${player.name}`
        );
      }
    }

    previousEquipment.set(player.id, current);
  }
}, 1);

world.afterEvents.playerLeave.subscribe(event => {
  previousEquipment.delete(event.playerId);
});
