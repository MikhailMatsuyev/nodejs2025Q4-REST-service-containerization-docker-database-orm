import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {IFavoritesResponse} from "../src/favorites/interfaces/favorites.interface";
import {PrismaService} from "../src/prisma/prisma.service";

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<IFavoritesResponse> {
    const [favoriteArtists, favoriteAlbums, favoriteTracks] =
      await Promise.all([
        this.prisma.favoriteArtist.findMany({
          include: {
            artist: true,
          },
        }),
        this.prisma.favoriteAlbum.findMany({
          include: {
            album: {
              include: {
                artist: true,
              },
            },
          },
        }),
        this.prisma.favoriteTrack.findMany({
          include: {
            track: {
              include: {
                artist: true,
                album: true,
              },
            },
          },
        }),
      ]);

    return {
      artists: favoriteArtists.map((fa) => fa.artist),
      albums: favoriteAlbums.map((fa) => fa.album),
      tracks: favoriteTracks.map((ft) => ft.track),
    };
  }

  // Artists
  async addArtist(id: string): Promise<string> {
    // Проверяем, существует ли артист
    const artist = await this.prisma.artist.findUnique({
      where: { id },
    });

    if (!artist) {
      throw new UnprocessableEntityException(`Artist with id ${id} not found`);
    }

    // Проверяем, не добавлен ли уже в избранное
    const existing = await this.prisma.favoriteArtist.findUnique({
      where: { artistId: id },
    });

    if (existing) {
      return 'Artist already in favorites';
    }

    await this.prisma.favoriteArtist.create({
      data: {
        artistId: id,
      },
    });

    return 'Artist added to favorites';
  }

  async removeArtist(id: string): Promise<void> {
    const favorite = await this.prisma.favoriteArtist.findUnique({
      where: { artistId: id },
    });

    if (!favorite) {
      throw new NotFoundException(`Artist with id ${id} not in favorites`);
    }

    await this.prisma.favoriteArtist.delete({
      where: { id: favorite.id },
    });
  }

  // Albums
  async addAlbum(id: string): Promise<string> {
    const album = await this.prisma.album.findUnique({
      where: { id },
    });

    if (!album) {
      throw new UnprocessableEntityException(`Album with id ${id} not found`);
    }

    const existing = await this.prisma.favoriteAlbum.findUnique({
      where: { albumId: id },
    });

    if (existing) {
      return 'Album already in favorites';
    }

    await this.prisma.favoriteAlbum.create({
      data: {
        albumId: id,
      },
    });

    return 'Album added to favorites';
  }

  async removeAlbum(id: string): Promise<void> {
    const favorite = await this.prisma.favoriteAlbum.findUnique({
      where: { albumId: id },
    });

    if (!favorite) {
      throw new NotFoundException(`Album with id ${id} not in favorites`);
    }

    await this.prisma.favoriteAlbum.delete({
      where: { id: favorite.id },
    });
  }

  // Tracks
  async addTrack(id: string): Promise<string> {
    const track = await this.prisma.track.findUnique({
      where: { id },
    });

    if (!track) {
      throw new UnprocessableEntityException(`Track with id ${id} not found`);
    }

    const existing = await this.prisma.favoriteTrack.findUnique({
      where: { trackId: id },
    });

    if (existing) {
      return 'Track already in favorites';
    }

    await this.prisma.favoriteTrack.create({
      data: {
        trackId: id,
      },
    });

    return 'Track added to favorites';
  }

  async removeTrack(id: string): Promise<void> {
    const favorite = await this.prisma.favoriteTrack.findUnique({
      where: { trackId: id },
    });

    if (!favorite) {
      throw new NotFoundException(`Track with id ${id} not in favorites`);
    }

    await this.prisma.favoriteTrack.delete({
      where: { id: favorite.id },
    });
  }
}
