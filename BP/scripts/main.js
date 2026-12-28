
import { world, system } from "@minecraft/server";

const previousEquipment = new Map();

const slots = [
    "head",
    "chest",
    "legs",
    "feet"
];

function getEquipment(player) {
    const equipment = player.getComponent("minecraft:equippable");

    if (!equipment) return null;

    return slots.map(slot => {
        const item = equipment.getEquipment(slot);
        return item ? item.typeId : "empty";
    });
}

system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
        try {
            const current = getEquipment(player);

            if (!current) continue;

            const previous = previousEquipment.get(player.id);

            if (previous && current.some((item, index) =>
                item !== previous[index]
            )) {
                player.playAnimation(
                    "animation.player.armor_equip"
                );
            }

            previousEquipment.set(player.id, current);
        } catch (error) {
            console.warn("Armor swap error: " + error);
        }
    }
}, 1);

world.afterEvents.playerLeave.subscribe(event => {
    previousEquipment.delete(event.playerId);
});
